# Part Five sources ("The Hands"): real footage, photos, data, 10 Dec 2026

Scope: every shot in docs/plan_P5.md that wants real footage or photos. Files go in `assets/broll/P5/<shot>/` (videos are gitignored). Nothing paid, no code edited.
Score = rubric /14 (docs/broll_rubric.md), judged from a 3-frame strip in `gen/broll/review_P5.jpg` (stills: full frame plus two 16:9 push crops).

**Access this session** (same as Part Four)
- **NASA Earth Observatory 150070 ("Almería's Sea of Greenhouses", Landsat 9 OLI-2, 24 May 2022, Lauren Dauphin / Adam Voiland, PD) could not be downloaded.** The page now lives at https://science.nasa.gov/earth/earth-observatory/almerias-sea-of-greenhouses-150070/ and its files (`almeria_oli2_2022144_lrg.jpg`, `almeriazm_oli2_2022144.jpg`) are on `assets.science.nasa.gov`, which the proxy blocks; `eoimages.gsfc.nasa.gov` resets the TLS handshake. Allow `assets.science.nasa.gov` to fetch it. NASA ISS and ASTER images of the same plain are used meanwhile.
- Wikimedia Commons: every file download returned **429** all session (the P5 builder was hitting Commons on the same IP: its files in `assets/broll/P5/build/` are 3.5 KB HTML error pages, not images). Commons picks are logged with exact titles and marked "queued".
- www.flickr.com blocked, so the MTA job-fair photos (Flickr 53524860786, 53525292745) can't be fetched by page either.

## Shot table
| Shot | Line / picture | Pick (file) | Source id / URL | Licence | Res, length | In-Out (s) | Score | Judgement |
|---|---|---|---|---|---|---|---|---|
| 002 | dockers lashing containers | **none usable** | Commons has only small stills ("Dockworker lashing a container.jpg" 538x717; "Lashing I-IV (7807188056…)" 852x567, CC BY-SA 2.0); Pixabay has no lashing footage | — | <1080p | — | — | Not found at quality. Use a wide real port shot (004) or ask for Pexels/DVIDS access. |
| 004 | working port zone | `004/pixabay_23759.mp4` | Pixabay 23759 | Pixabay CL | 3840x2160, 19 s | 2-18 | 11/14 | Real container terminal at night from a drone, cranes and lit ships, deep blacks. Not golden morning; port not named. |
| 004 alt | Tanger Med | **queued (Commons)** "PortofTangerMed1.jpg" (CC BY-SA 4.0, 5472x2730); "Tanger Med - 01.JPG" (CC BY-SA 3.0, 3858x2583) | Commons | as listed | stills | — | unseen | The named zone the plan wants; stills only. |
| 005 | a factory cell makes a copy of itself (Michoud VAC) | `005/NASA_MAF_20260814_CS6_Ring_Lift_TL_orig.mp4` | NASA images.nasa.gov `MAF_20260814_CS6_Ring_Lift_TL` ("Production Begins on Sixth Core Stage Hardware", Aug 2026) | PD (NASA) | 3840x2160, 20.5 s | 8-20.5 | 12/14 | First ~7 s is a fisheye look up the tooling; then top-down time-lapse: a finished ring is lifted off the segmented ring tool, people tiny, crew walks the floor. Real motion, composed, literal "machine-building". |
| 005 still | VAC, one-point | `005/MAF_20251027_CS4_LH2_aftdome-liftVAC_002~orig.jpg` | NASA `MAF_20251027_CS4_LH2_aftdome-liftVAC_002` | PD | 8256x5504 | — | 12/14 | Looking straight up the Vertical Assembly Center at a dome: perfect symmetry, blue tooling, push-in works. |
| 005 still 2 | VAC with people small | `005/MAF_20260511_CS4_LoxAftDomeLift01~orig.jpg` | NASA `MAF_20260511_CS4_LoxAftDomeLift01` (May 2026) | PD | 7643x5098 | — | 11/14 | Dome lowered into the VAC, technicians on lifts, scale reads at once. Also `MAF_20251003_CS4_LH2_Barrel5_lift_008~orig.jpg` (8143x5429) and `MAF_20260814_CS6_ESringOffSRT04~large.jpg` (1919x1279, Aug 2026). |
| 005 reel | Michoud production b-roll | `005/NASA_MAF_2025_CS3_CS4_Production_large.mp4` | NASA `MAF_2025_CS3_CS4_Production` | PD | 1920x1080, 114.6 s | pick segments | 10/14 | Edited reel (starts on black); tank lifts and the VAC from below. Source of extra 3-5 s moments. |
| 006 | people set goals and check the work | `006/MAF_20260812_CS6_RingWelds_on_SRT-05~orig.jpg` | NASA `MAF_20260812_CS6_RingWelds_on_SRT-05` (Aug 2026) | PD | 7179x4788 | — | 10/14 | Technician checking the ring-weld tooling, real, hard hat; even hall light. |
| 006 alt | inspection inside the dome | `006/MAF_20260511_CS4_LoxAftDomeLift05~orig.jpg` | NASA `MAF_20260511_CS4_LoxAftDomeLift05` | PD | 7552x5037 | — | 11/14 | A technician looks up through the dome's manhole: strong graphic, a person small inside the work. Also `MAF_20260812_CS6_SRTRing04~large.jpg` (1920x1280). |
| 009 | house module craned onto a foundation | **not found** | Pixabay: only birds and tower cranes; Commons "modular home crane" returned nothing (one more search queued). Builder tried "modular_northstowe" (Commons) - its file is a 429 error page | — | — | — | — | Missing. |
| 011 | office floors going dark, night time-lapse | **not found real** | Pixabay 50352/50353 look CG (uniform window lights); 3134 is a real night skyline but not floors going dark | — | — | — | — | Missing; a code time-lapse over a real still may be needed. |
| 012a | real job-fair queue | **queued (Commons)** "US Navy 081117-N-8856L-002 Hopeful job seekers line up at the Career Fair held by Naval Facilities Engineering Command.jpg" (PD, 2160x1440); "Hiring event at Joint Base Myer–Henderson Hall 2025.jpg" (PD, 5126x2786); "A line at the job fair (52762895136).jpg" (CC BY 2.0, 2905x1634) | Commons | as listed | stills | — | unseen | Real queues of job seekers. The P5 builder also targeted MTA "More Than 1,000 Applicants Attend NYC Transit Job Fair in Brooklyn" (Flickr 53524860786 / 53525292745, MTA, CC BY 2.0) - its downloads failed (HTML). No real job-fair **video** found (DVIDS key invalid; Pixabay none). |
| 012b | delivery riders waiting at night | **queued (Commons)** "DSC 7710 Two motorbike delivery riders waiting at the roadside at night one wearing a green delivery jacket and helmet the other in red with a delivery box mounted on the back.jpg" (CC BY-SA 4.0, 5568x3712); "DFC 1639 A nighttime street food stall lit up as a vendor prepares orders while a delivery rider in a green jacket waits to pick up food.jpg" (CC BY-SA 4.0, 5568x3712); "Des livreurs à vélos … devant PanzerotTiamo (cours Lafayette, Lyon, France) en février 2019.jpg" (CC0, 3892x2812) | Commons | as listed | stills | — | unseen (titles exact) | Exactly the plan's picture: riders waiting at night, practical light. Stills, so 2.5D. |
| 012b alt | courier, daytime | `012b/pixabay_159457.mp4` | Pixabay 159457 | Pixabay CL | 3840x2160, 8 s | 2-8 | 6/14 | Real bicycle courier, but daytime, flat light, and a legible Glovo bag as subject: fails "brand as subject". Last resort. |
| 015 | blast-furnace tapping | **queued (Commons)** "Iron and slag tapping from a blast furnace tap hole — Випуск продуктів плавки з льотки доменної печі 1.jpg" / "… 2.jpg" (CC BY-SA 3.0, 3264x2448); "Blast furnace 2204-0092.jpg" (CC BY-SA 4.0, 5488x3662) | Commons | as listed | stills | — | unseen | Real tap-hole stream, practical light. No tapping video found (Pixabay 337950 is a hazy steelworks exterior; 10447 Duisburg is already used as BC_10447). |
| 016 | Boston Metal pilot cell | **not fetched** | press kit only (bostonmetal.com not tried: not on the allowed list) | editorial | — | — | — | — |
| 019 | people collecting water | `019/pixabay_78363.mp4` | Pixabay 78363 | Pixabay CL | 1920x1080, 13 s | 0-12.8 | 10/14 | A woman working a village hand pump, water into a bucket, locked. Soft daylight. Commons alts queued: "The improved well (14007243072).jpg" (CC BY-SA 2.0, 5976x3992), "Women and Children at Community Well.jpg" (CC BY-SA 4.0, portrait). |
| 021 | Almería greenhouses from orbit | `021/iss008e14686_orig.jpg` | NASA ISS008-E-14686, 7 Feb 2004 (images.nasa.gov) | PD | 3032x2008 | — | 11/14 | Natural colour: the white sea of plastic on the Campo de Dalías between dark mountains and sea. Best available while EO 150070 is blocked. |
| 021 alt | same, ASTER | `021/PIA25791~orig.jpg`; `021/PIA14146~orig.jpg` | NASA/JPL PIA25791 "Poniente Almeriense, Spain" (2023); PIA14146 (2011) | PD | 2505x1468; 2037x1270 | — | 10/14; 9/14 | False colour (vegetation red): good as a second layer, not the hero. Commons also has the Landsat 8 OVERVIEW image "Greenhouses of Almería, Spain.jpg" (CC BY 2.0, 12658x13068) and Copernicus Sentinel-2 "The sea of greenhouses, Almería.jpg" (3507x2540): queued. |
| 021 drone | real drone over the greenhouses | **not found** | Pixabay ("almeria", "el ejido", "greenhouse aerial", "invernadero"): none; Commons video searches for Almería/El Ejido: none | — | — | — | — | **Missing hero clip.** Commons has ground/drone stills "Invernaderos 2/3/4.jpg" (CC BY 4.0, 4624x2084) and "El Ejido aerial.jpg" (CC BY-SA 4.0, 5100x3400): queued. Pexels/Vimeo would need host access. |
| 022 | track-laying machine | **queued (Commons)** "Track-Laying machine CPG500.jpg" | Commons | CC BY-SA 4.0 | 4112x3083 | — | unseen | Chinese CPG500 track-laying machine, real. (Builder also targeted it; failed.) |
| 022 | nuclear carrier / reactor ship | **queued (Commons)** "A section of the aircraft carrier Gerald R. Ford is moved into place. (8413078877).jpg" (PD, 2100x1397); "The aircraft carrier Gerald R. Ford under construction. (8414176558).jpg" (PD, 2100x1170); "Reactor containment vessel NS Savannah Baltimore MD2.jpg" (CC BY-SA 4.0) | Commons | as listed | stills | — | unseen | Real Newport News build (US Navy, PD). |
| 023 | battery shredding line | **not found** | Pixabay 223170 is a scrap-yard aerial (not batteries) | — | — | — | — | Missing. |
| 024 | brewery fermentation hall | **queued (Commons)** "Brewing tanks in Tartu brewery.jpg" (CC BY-SA 4.0, 6000x4000); "Dugges - Fermentation tanks.jpg" (CC0, 3648x2736) | Commons | as listed | stills | — | unseen | Pixabay has no brewery tanks. |
| 026 | drip irrigation macro | **not found** | Pixabay only sprinklers (44765, 44771: wrong technique); Commons video only pivot irrigation (NRCS, PD) | — | — | — | — | Missing; sprinklers would be "generic for its line". |
| 027 | Artemis II | `027/NASA_KSC_ART_II_Causeway_Launch_low_angle_orig.mp4` | NASA "KSC ART II Cause Way Launch low angle" (1 Apr 2026, slow motion) | PD | 3840x2160, 527 s | 20-75 | 13/14 | Locked low angle across water: ignition at ~22 s, clears the tower ~45-70 s; hard practical light, sky gradient. (The builder's `P5/nasa_launch_causeway.mp4` may be the same clip.) |
| 027 alt | stack at sunset | `027/NASA_SLS_KSC_01282026_ARTII_Pad_sunset_anamorphic_large.mp4` | NASA "SLS_KSC_01282026_ART II at Pad sunset anamorphic" | PD | 1920x676 (2.84:1), 134 s | 5-40 | 10/14 | Golden backlight through grass, lens flares; letterboxed, under 1080 tall (the 4K orig, 359 MB, would fix that). |
| 028 | south pole / base camp | — | builder already holds `P5/nasa_lunar_south_pole.jpg`; images.nasa.gov has no "Artemis Base Camp" concept art under that name | PD | — | — | — | Not re-sourced. |

## Data notes
- Almería EO 150070 (from the page): Landsat 9 OLI-2, 24 May 2022; greenhouses >40,000 ha, nearly all of the Campo de Dalías; 2.5-3.5 Mt of produce a year.
- ISS008-E-14686 caption (NASA): "Over the past 50 years, the small coastal plain (campo), some 30 kilometers southwest of the city of Almeria, has been intensively developed…"

## Commons queue (for a later retry)
All titles above marked "queued" (P4 and P5) are in one list; the spaced downloader (`cdl.py`, one request per 25 s, 6 passes) was left running from the session scratchpad. Anything it gets lands in the shot folders as `commons_<name>`; check for 3.5 KB HTML files (429 pages) before use.

## P5 build (builder, 10 Dec 2026): what the P5 composition uses
Processed by tools/edit/p5_media.py into motion/public/p5/ (one ffmpeg pass per clip: trim, 24 fps, 1080p, true blacks).
| Shot | File (public/p5) | Source | Licence |
|---|---|---|---|
| P5-002 workers | workers.mp4 | Pixabay video 135892 (concrete slab pour, Colombia) | Pixabay Content License |
| P5-004 port (rhyme A) | port.mp4 | Pixabay video 216315 (deepwater container terminal, aerial) | Pixabay Content License |
| P5-005 factory cell | michoud_vac.mp4 | NASA, "MAF_20231218_CS3_LOX AftDome_VAC-Load-TL" (images.nasa.gov) | Public domain (NASA) |
| P5-006 technicians | technicians.jpg | NASA MAF_20260812_CS6_SRTRing04 (sourcing agent, 006/) | Public domain (NASA) |
| P5-009 house site (rhyme C) | site.mp4 | Pixabay video 44887 (LadislavBur; same build as Section C's C10, Pixabay 41826) | Pixabay Content License |
| P5-011 office | office.mp4 | Pixabay video 50352 | Pixabay Content License |
| P5-012 courier | courier.mp4 | Pixabay video 159457 | Pixabay Content License |
| P5-014a steelworks | steelmill.mp4 | Pixabay video 337950 | Pixabay Content License |
| P5-015 molten iron | furnace.jpg | Pixabay photo 647399 (zephylwer0), 1280 px web size | Pixabay Content License |
| P5-016b cement | cement.jpg | Pixabay photo 6704176 (HansLinde), 1280 px | Pixabay Content License |
| P5-018 units | units.jpg | Generated (Seedream 5.5, $0.03), objects only; reality brief in docs/reality_briefs_overnight.md | own |
| P5-019 water | water.mp4 | Pixabay video 78363 | Pixabay Content License |
| P5-021a Almería | almeria_iss.jpg | NASA ISS008 astronaut photo iss008e14686 (sourcing agent, 021/) | Public domain (NASA) |
| P5-021b Almería hero | almeria_2023.jpg | NASA Earth Observatory PIA25791, Landsat 2023 (021/) | Public domain (NASA) |
| P5-022a rail | rail.mp4 | Pixabay video 43043 | Pixabay Content License |
| P5-022b shipyard | shipyard.mp4 | Pixabay video 119349 (Belfast) | Pixabay Content License |
| P5-023a recycling | scrap.mp4 | Pixabay video 223170 | Pixabay Content License |
| P5-024a lab | lab.mp4 | Pixabay video 262464 | Pixabay Content License |
| P5-024b tanks | tanks.jpg | Pixabay photo 5055929 (Mrdidg), 1280 px | Pixabay Content License |
| P5-025a cell culture | petri.mp4 | Pixabay video 262188 | Pixabay Content License |
| P5-026 drip line | drip.jpg | Pixabay photo 2382186 (yassineexo), 1280 px | Pixabay Content License |
| P5-027a launch | launch.mp4 | NASA "KSC ART II Cause Way Launch low angle" (images.nasa.gov) | Public domain (NASA) |
| P5-027b Orion + Moon | orion.mp4 | NASA jsc2026m000073 Artemis II Flight Day 6 highlights, 19:10-19:15 | Public domain (NASA) |
| P5-028 south pole | south_pole.jpg | NASA/GSFC/ASU LRO mosaic PIA13523 | Public domain (NASA) |
| P5-030a RASSOR | rassor.mp4 | NASA KSC-20190605 RASSOR testing B-roll | Public domain (NASA) |
| P5-030b mass driver | massdriver.jpg | Generated (Seedream 5.5, $0.03), no people | own |
| P5-031 tug + depot | tug.jpg | Generated (Seedream 5.5, $0.03), no people | own |
| P5-012a job fair (not yet in) | jobfair.jpg | "More Than 1,000 Applicants Attend NYC Transit Job Fair in Brooklyn" (MTA, Flickr 53525292745, Wikimedia Commons) | CC BY 2.0; download blocked by Commons rate limit tonight |
Data and claims on screen: CEQ EIS Timelines 2020 (4.5 yr); GCP 2025 via OWID (39 Gt); worldsteel/IEA (steel 7-9 %); DEWA Hassyan ($0.365/m³); World Bank 2019 (>$1/m³); University of Almería (€0.45-0.53/m³); WHO/UNICEF JMP 2025 (2.1 bn); FAOSTAT 2022 (~80 bn land animals); NASA fact sheets (escape energies). Simulation: data/wargame_labour_by_year.csv, data/wargame_medoid_quarterly.csv.
