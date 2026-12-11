# Part Four sources ("The Engine"): real footage, photos, data, 10 Dec 2026

Scope: every shot in docs/plan_P4.md that wants real footage or photos. Files go in `assets/broll/P4/<shot>/` (videos are gitignored). Nothing paid, no code edited.
Score = rubric /14 (docs/broll_rubric.md), judged from a 3-frame strip in `gen/broll/review_P4.jpg` (stills: full frame plus two 16:9 push crops).

**Access this session**
- NASA Earth Observatory has moved to science.nasa.gov; its image files are now on `assets.science.nasa.gov` (blocked by the proxy) and `eoimages.gsfc.nasa.gov` resets the TLS connection. **No EO image could be downloaded** (Bhadla, Longyangxia, Atacama). NASA/JPL ASTER images through images-api.nasa.gov work and are used instead.
- Wikimedia Commons: search works slowly; **every file download from upload.wikimedia.org returned 429** for the whole session (a parallel P5 builder was fetching from Commons on the same IP). Commons picks below are logged with exact titles and marked "queued"; the spaced downloader `cdl.py` list is reproduced at the end so it can be re-run later.
- Blocked: euro-fusion.org, ccfe.ukaea.uk, www.iter.org, www.flickr.com, api.pexels.com, assets.science.nasa.gov. So no JET/MAST-U/W7-X/ITER footage could be fetched from the owners.

## Shot table
| Shot | Line / picture | Pick (file) | Source id / URL | Licence | Res, length | In-Out (s) | Score | Judgement |
|---|---|---|---|---|---|---|---|---|
| 002 | HV lines, low sun, no fog | `002/pixabay_53364.mp4` | Pixabay 53364, https://pixabay.com/videos/id-53364/ | Pixabay CL | 1920x1080, 38 s | 0-12 | 10/14 | Real pylon and lines on an orange sky, locked; light dims after 12 s. No data campus or substation in frame (none found real). |
| 002 alt | substation at sunset | `002/pixabay_159678.mp4` | Pixabay 159678 | Pixabay CL | 1920x1080, 26 s | 2-14 | 9/14 | Real substation silhouette, but two posed engineers with blueprints: stock feel. Fallback only. |
| 005 | gas plant, golden hour | **queued (Commons)** | "A view from a natural gas combined cycle power plant 2.jpg" (CC BY-SA 4.0, 4160x3120); "Kazerun Combined Cycle Power Plant 1.jpg" (CC0, 3774x2830); "Combined Cycle Power Plant.jpg" (CC BY-SA 4.0, 4608x2592) | as listed | stills | — | unseen | Only stills of CCGTs found; Pixabay has coal/nuclear plants only (128310/128312 lignite plant across a lake, not gas). Light unknown until downloaded. Plan fallback (generated campus-from-turbine-side still) likely needed. |
| 008 | solar at dawn | `008/pixabay_5858.mp4` | Pixabay 5858 | Pixabay CL | 1920x1080, 15 s | 0-15 | 11/14 | Tracker rows silhouetted against a low sun, time-lapse clouds; hard light, deep blacks. Ground level, not aerial. |
| 008 alt | aerial solar field | `008/pixabay_152367.mp4` (+ `pixabay_50568.mp4`) | Pixabay 152367; 50568 | Pixabay CL | 3840x2160, 12 s; 20 s | 0-12 | 8/14 | Real aerials but flat midday/overcast light; 152367 has greenhouses in frame. No dawn aerial found. |
| 011 | robot installers | `011/energygov_terabase_terafab_press.jpg` | Terabase "Terafab" press still on energy.gov SETO "Success Story: Putting Solar Energy Installation on Autopilot" https://www.energy.gov/eere/solar/articles/success-story-putting-solar-energy-installation-autopilot | Company press image hosted by DOE: **editorial; credit Terabase, confirm** | 2500x1568 still | — | 11/14 | An autonomous rover carrying a pre-assembled module string along the tracker rail, long hard shadows. Literal "robots take over installation". 2.5D push. AES Maximo / Charge Robotics press pages not reachable. |
| 011 alt | field factory | `011/energygov_terabase_rover_20220707.jpg` | same page (photo 7 Jul 2022, DOE visit) | DOE page; credit to confirm | 4000x3000 | — | 8/14 | Real assembly line in the field factory, but visitors in vests watching (posed). |
| 012 | Bhadla / Longyangxia from orbit | **none downloaded** | NASA EO image files blocked; NASA images API has neither | — | — | — | — | Plan's fallback depends on EO; Commons searches for both still queued (rate-limited). |
| 014 | grid battery site | **none found** | Pixabay only has CG battery renders (159935 = 3D, reject) | — | — | — | — | Commons "Moss Landing battery storage" / "battery storage facility" searches queued. |
| 018 | transformer on heavy-haul trailer | **queued (Commons)** | "Transformer Mega Load In Cow Canyon (127315125).jpeg" | CC BY 3.0 | 2048x2016 still | — | unseen | Only candidate found; square still. |
| 019 | real linemen | **queued (Commons)** "REN overhead power line maintenance PT 2018 E.webm" | https://commons.wikimedia.org/wiki/File:REN_overhead_power_line_maintenance_PT_2018_E.webm | CC BY 2.0 (REN, Portugal) | 1920x1080, 8 s | TBD | unseen | The only real line-crew **video** found: REN crews on an overhead line. Download hit 429 four times. |
| 019 alt | WAPA lineman in a bucket | `019/energygov_37495815834_0e8cd196be_b_1.jpg` | energy.gov "How the Energy Department is Helping to Restore Power in Puerto Rico and the U.S. Virgin Islands" (WAPA photo, DOE Flickr 37495815834) | US gov work (PD) | 1024x576 still | — | 7/14 | Real WAPA lineman in a bucket truck restringing, USVI 2017; hard sun, blue sky. Below 1080p. |
| 019 alt2 | SWPA crew setting a structure | `019/energygov_NewStructureInstall.jpg` | https://www.energy.gov/swpa/articles/storm-damage-followup | US gov work (PD) | 1512x2016 portrait | — | 7/14 | Real crew, phone snapshot, portrait. Commons also has WAPA St Thomas stills (CC BY 2.0, 1280x720 and smaller: "Transmission conductor work, Oct. 16 (37075311934).jpg", "DOE deploys 25-person WAPA crew to St. Thomas (36783704954).jpg"): queued. No line robot (LineRanger) or drone stringing found. |
| 020 | cable ship | **queued (Commons)** | "2024-10-22 01 CABLE INNOVATOR - IMO 9101132 – Victoria, BC CAN.jpg"; "2024-10-02 01 ILE DE BREHAT (Île de Bréhat) - IMO 9247053.jpg" | CC BY 4.0 | 6012x4000; 5812x3867 | — | unseen | Real cable-laying ships, ship-spotter stills. |
| 022 | die photo (Fritzchens Fritz) | **not fetched** | Flickr (CC0) needs www.flickr.com for the photo pages; Commons search queued | CC0 | — | — | — | — |
| 025 | real sea at dawn | `025/pixabay_199001.mp4` | Pixabay 199001 (Lanzarote) | Pixabay CL | 4096x2160, 54 s | 5-20 | 12/14 | Sun just above a clean horizon, wet rock reflections, locked. |
| 025 | Atacama lithium ponds | `025/PIA23420~orig.jpg` | NASA/JPL PIA23420 "Salar de Atacama, Chile" (ASTER, 2019), images.nasa.gov | PD (NASA/JPL) | 1508x1856 still | — | 10/14 | Real evaporation ponds, turquoise on grey salt. Portrait and under 1920 wide: crop a 16:9 band and push slowly. Replaces the blocked EO image. |
| 026 | real plasma | `026/energygov_DIIID_NSTXU_inside_vessel_with_plasma.png` | DOE Office of Science, "Burning Plasma Science: Foundations" https://www.energy.gov/science/fes/burning-plasma-science-foundations | US gov page; images credit General Atomics / PPPL: **confirm** | 911x718 composite | — | 5/14 | Contains a real NSTX-U fast-camera plasma frame (~300 px) and vessel interiors. Too small; reference only. |
| 026 | JET plasma still | **queued (Commons)** "Joint European Torus ICRF discharge and magnetic flux.jpg" | Commons | CC BY 3.0 (EFDA-JET) | 1771x1121 | — | unseen | Real JET plasma photo. Also "Wendelstein 7-X.jpg" (CC BY 4.0, hall). **No licensed real plasma video found**: JET/EUROfusion, MAST-U and W7-X footage sit on blocked hosts (EUROfusion media is normally CC BY 4.0 with credit; UKAEA and IPP press footage is "free for editorial use with credit": confirm before use). |
| 028 | ITER site aerials | **none** | www.iter.org blocked; Commons search queued | ITER images: credit ITER Organization, commercial use to confirm | — | — | — | — |

Not sourced here (code or other shots): 001, 003-004, 006-007, 009-010, 013, 015-017, 021, 023-024, 027.

## Data notes
- Terabase: DOE SETO award (2019) for the Terafab field factory (energy.gov page above). AES Maximo: ~100 MW installed by robot at Bellefield, reported March 2026 (Electrek, 29 Mar 2026; caption only, no image licence).
- Atacama: PIA23420 is ASTER; if Geoff wants the EO "lithium ponds" Landsat image, it needs `assets.science.nasa.gov` allowed.

## Commons queue
The "queued" titles are in `gen/broll/commons_queue_P4P5.txt` (shared with Part Five); see the note at the end of docs/sources_P5.md.

## Used in P4 v01 (builder, 10 Dec)
| Shot | Asset | Source | Licence |
|---|---|---|---|
| 002 | motion/public/p4/lines_plants.mp4 | Pixabay video 2151 (FindingFootage), 0-4.2 s at half speed | Pixabay CL |
| 006 | solar_dawn.mp4 | Pixabay 5858 | Pixabay CL |
| 009 | terabase.jpg | Terabase Terafab rover, energy.gov SETO success story | editorial, credit Terabase (confirm) |
| 010 | solar_field.mp4 | Pixabay 152624 (MarandaP) | Pixabay CL |
| 014 | ghi.png | "World GHI Solar-resource-map GlobalSolarAtlas World-Bank-Esmap-Solargis.png" (Commons, 1280 px), data area only | CC BY 4.0 (World Bank/ESMAP/Solargis) |
| 014 | lights.png | NASA Black Marble (motion/public/earth/earth-night.jpg), resampled to the GHI map geometry | PD (NASA) |
| 016 | sunzia_terrain.jpg | SRTM via AWS Terrain Tiles (terrarium z8), contours/hillshade in code | PD / open (AWS Open Data) |
| 026 | sea.mp4 | Pixabay 21175 (ChristianBodhi) | Pixabay CL |
| 027 | atacama.jpg | NASA/JPL PIA23420 | PD |
| 031 | lines_gold.mp4 | Pixabay 53364 (Close-UpStock) | Pixabay CL |
| 004, 012, 017, 018, 019 | gas_campus, bess, transformer, sst_line, drone_stringing | Seedream 5.5 stills, no people (reality briefs in docs/reality_briefs_overnight.md) | generated, $0.15 total |
Data: IEA Energy and AI (2025); Ember (2024 generation); OWID/IRENA/Nemet module prices; SolarPower Europe GMO capacity (2025 est.); IEA Grids report (2023); CEQ EIS timelines (2020); simulation medoid (data/wargame_medoid_quarterly.csv); JET 1997 (EUROfusion); Degrave et al. 2022.
Commons downloads of real gas CCGT, transformer mega load, JET plasma, ITER aerials, die shot and cable ship stayed 429 all session (queue: scratchpad p4/q3.txt); swap them in for 004/017/028/031 when they arrive.

## Review 6 (11 Dec, Geoff's P4 v05 notes, batch 3) · data and media
| Shot | What | Source |
|---|---|---|
| 002b | chips a generation a year vs gas plants 5–7 years order-to-power | Nvidia data-centre roadmap (annual cadence, 2024–2028); 2025 utility and turbine-maker reports of 5–7-year waits (to re-confirm against one cited article before lock) |
| 005 | CO₂ still in the air | IPCC AR5 impulse response, Joos et al. 2013 multi-model mean: 0.2173 + 0.2240e^(−t/394.4) + 0.2824e^(−t/36.54) + 0.2763e^(−t/4.304); emission shapes illustrative |
| 007 | electricity from new plants, US ¢/kWh | Lazard LCOE v14 (2020) historical means 2009–2020 + v15 (2021): solar 35.9 → 3.6, gas CC 8.3 → 6.0, coal 11.1 → 10.8 (from memory of the published table: re-check against the PDF before lock); record 1.04¢/kWh, Al Shuaibah PV tender, Saudi Arabia, 2021 |
| 008 | capacity at year end; 2025–26 estimates | IRENA; SolarPower Europe GMO 2025 (2.2 TW end-2024; ~2.85 TW end-2025 est.; 3 TW passed early 2026) |
| 013 | robot run time per charge | maker specs (≈2–5 h a charge: Agility Digit, Apptronik Apollo, Figure) — the dial shows ~4 h today |
| 015 | 80 M km vs Earth–Sun 149.6 M km | IEA Grids report (2023) |
| 016 | terrain, routes | SRTM (AWS Terrain Tiles z8) → public/p4/sunzia_dem.png, sunzia_tex.jpg; 60 least-cost routes on slope cost (skimage route_through_array), src/p4/routes.json; tools/data/p4_r6_data.py |
| 024 | disc budget | simulation (p4/sim.json, run 4316) |
| 030 | Lawson triple product | Wurzel & Hsu 2022 (arXiv 2105.10954), Table 6 records; Q_sci contours recomputed with their Eq. for peaked profiles (ν_T=3, ν_n=0.2), Z_eff=1.5, Z̄=1.2, η_abs=0.9, Bosch–Hale D-T; src/p4/lawson.json |
| 014 | sunlight map | Global Solar Atlas map recoloured to one warm ramp (hue read back to value), public/p4/sun_world_v2.png |
| 006, 027 | media | Pixabay 156444; Commons Lithium paraffin.jpg (PD); tools/edit/p4_r6_media.py |
