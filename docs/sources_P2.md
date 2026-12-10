# Part Two sources (real footage, photos, paper beats) — 10 Dec 2026

Shots are those marked real footage / real photo in docs/plan_P2.md. Files: `assets/broll/P2/<shot>/`. Credits also appended to `assets/broll/CREDITS.txt`.

**Access problems this session (why some PD picks are not downloaded):**
- DVIDS API: the key in `DVIDS_API_KEY` is rejected ("API key is not in a valid format", HTTP 403). No DVIDS search was possible.
- Wikimedia Commons: search API works (slowly); every media download from upload.wikimedia.org returned **429 Too many requests** (shared IP), including transcodes.
- Internet Archive: search works; downloads redirect to `*.archive.org` data nodes, which the session proxy blocks.
- Flickr (NIAID, NRC, DOE) and phil.cdc.gov are blocked by the proxy.

## B-roll
| Shot | Line / picture | Pick | Source · ID · URL | Licence | Res, length | In-Out (s) | Status | Judgement |
|---|---|---|---|---|---|---|---|---|
| 002 | campus aerial, daylight | **none found** | Pixabay, Commons, NASA searched ("data center aerial", "server building", ...): no real hyperscale campus | — | — | — | not found | Use the plan's fallback (Part One campus still + living network). |
| 010a | "nuclear weapons": Minuteman III launch | IA `DOD1046704521920x10806221k` (USAF, 2 Aug 2017) | https://archive.org/details/DOD1046704521920x10806221k | Public domain (US gov; PD mark) | 1920x1080, 63.8 s | TBD | **blocked** (IA node) | Right subject, 1080p, PD. Alt: Commons "Minuteman GT 245 Operational Test Launch - LF-10 Vandenberg SFB - 9 Feb 2023" (PD) is only 1024x576. |
| 010b | "live comfortably": park, golden hour | Pixabay 37359 | https://pixabay.com/videos/id-37359/ | Pixabay CL | 3840x2160, 8 s | 0-8 | downloaded | Real people at ease on a lawn, locked; dusk is soft and flat, not golden hour. Fallback only (~9/14). |
| 010c | "no longer decide anything": empty chamber | **none found** | Commons/IA/Pixabay video searched | — | — | — | not found | House Recording Studio feed not reachable here. |
| 014 | "power grid's controls": control room | **none found** | Commons has only B&W HAER stills of BPA panels (B&W is banned) | — | — | — | not found | Pixabay control rooms are Chernobyl ruins or sci-fi: reject. |
| 017 | "pathogen": NIAID colour micrograph | Commons "Colorized scanning electron micrograph of a cell (teal) infected with SARS-CoV-2 virus particles (orange), isolated from a patient sample" (NIAID) | https://commons.wikimedia.org/wiki/File:Colorized_scanning_electron_micrograph_of_a_cell_(teal)_infected_with_SARS-CoV-2_virus_particles_(orange),_isolated_from_a_patient_sample.jpg | CC BY 2.0 (NIAID) | 2719x2118 still | — | **blocked** (Commons 429) | Real, literal, deep black background. |
| 019a | "Drone swarms": Perdix | Commons "DOD 103983712-1024x576-1769k.webm" | https://commons.wikimedia.org/wiki/File:DOD_103983712-1024x576-1769k.webm | Public domain | 1024x576, 211 s | TBD | **blocked**; **below 1080p** | Only Perdix copy found; fails the 1080p rule. A DVIDS HD original needs a working key. |
| 019b | P-8 dropping sonobuoys | **none found** | Commons/IA searched | — | — | — | not found | Needs DVIDS. |
| 019c | submarine surfacing | **none found at ≥1080p** | Commons "Breaking the Ice.ogv" is PD but 640x360 | — | — | — | not found | Needs DVIDS (ICEX). |
| L46a | "choose for itself to kill": uncrewed vessel trials | Commons "Unmanned Surface Vessel Demonstration (968332).webm" | https://commons.wikimedia.org/wiki/File:Unmanned_Surface_Vessel_Demonstration_(968332).webm | Public domain (DVIDS 968332) | 3840x2160, 48 s | TBD | **blocked** (Commons 429) | Best fit. Alt: "T38 Devil Ray USV Operations 220429-A-ZV876-3001.webm" (PD, 1080p, 28 s). |
| L46b | dignified transfer (optional) | Commons "President Trump & The First Lady Attend the Dignified Transfer of U.S. Service Members at Dover.webm" | https://commons.wikimedia.org/wiki/File:President_Trump_%26_The_First_Lady_Attend_the_Dignified_Transfer_of_U.S._Service_Members_at_Dover.webm | Public domain | 3840x2026, 53 s | TBD | **blocked**, not recommended | Features a sitting president: political, not neutral. Geoff's call; prefer a transfer without officials (needs DVIDS). |
| 022 | "power-plant permits" | Pixabay 29413 | https://pixabay.com/videos/id-29413/ | Pixabay CL | 3840x2160, 6 s | 0-6 | downloaded | Real nuclear plant plume, time-lapse, autumn valley. Valley mist conflicts with "no fog"; plant is small. Fallback (~9/14); DOE/NRC sources blocked. |
| 033a | weights: secure data hall | Pixabay 377880 | https://pixabay.com/videos/id-377880/ | Pixabay CL | 1920x1080, 31 s | 5-15 | downloaded, weak | Server-rack LEDs in the dark. Generic "tech" (hard-reject risk); new upload (id ≥200000), no AI tag but check. Not recommended. |
| 033b | DNA synthesiser (NHGRI) | **none found** | Commons/IA searched | — | — | — | not found | — |
| 033c | water systems: treatment plant | Pixabay 208788 | https://pixabay.com/videos/id-208788/ | Pixabay CL | 3840x2160, 20 s | 2-14 | downloaded | Top-down clarifier with cross walkways pulling back to the whole plant. Composed and literal, slow drone. Recommend (~11/14). |
| 039 | "resource curse": pumpjacks in clear light | Commons "Working pumpjack in Daqing 20240427092054.webm" | https://commons.wikimedia.org/wiki/File:Working_pumpjack_in_Daqing_20240427092054.webm | CC BY-SA 4.0 | 4096x2160, 25 s | TBD | **blocked** (Commons 429) | Alts: "Pumpjack.webm" (CC BY-SA 4.0, 1080p, 14 s), "Pumpjack at the Kern River Oil Field.webm" (CC0, 1080x1080). Pixabay has no real pumpjack. |
| 043 | NPS trail crew | **none found at ≥1080p** | IA `nps-video-alka-rock-wall-workers` (PD, 480x270); IA `nps-video-klgo-rock-garden-bridge-replacement` (PD, 854x480) | PD | <1080p | — | not found / blocked | Right subject, too small and blocked. |
| 044 | Alaskan town | Pixabay 100339 | https://pixabay.com/videos/id-100339/ | Pixabay CL | 2560x1440, 14 s | 6-14 | downloaded | Drone over coastal water to a real Alaskan town (town not named). Overcast and flat. Fallback (~8/14). |

## Paper beats (Playwright, Chromium, 1920 px wide, DPR 1) in `motion/public/paper/`
Each has `_full.png` (whole page), `_1080.png` (1920x1080 crop centred on the line) and `_boxes.json` (bbox and per-line boxes in both coordinate systems, from a DOM Range over the text nodes).

| File stem | Page | Highlight sentence | bbox on full page (x, y, w, h) |
|---|---|---|---|
| p2_oncd_nsa_cisa_statement_2dec | CISA "Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities" (ONCD, NSA, CISA), released 2 Dec 2026. https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities | "Our current assessment, in consultation with these technology companies, is that recent SI advances do not present an immediate and widespread threat to that cryptography." | 292, 1343, 1328, 55 (2 lines) |
| p2_nsa_pqc_advisory_2dec | NSA press release, 2 Dec 2026, "NSA Advises Immediate Transition to Post-Quantum Cryptography…" | "NSA advises National Security Systems (NSS) owners, operators, and vendors to immediately accelerate the transition to post-quantum cryptography (PQC)." | 438, 365, 1014, 47 (2 lines) |
| p2_anthropic_openai_joint_5dec | anthropic.com/news/joint-statement-cryptography (Anthropic + OpenAI, 5 Dec 2026) | "In recent months, while testing unreleased models, researchers at Anthropic and OpenAI separately found weaknesses in some of the cryptography that protects the internet." | 593, 312, 702, 47 (2 lines) |
| p2_industry_pqc_joint_2dec | anthropic.com/news/joint-statement-post-quantum-cryptography (Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle; 2 Dec 2026) | "We strongly support the guidance issued by the U.S. government urging organizations to move to the algorithms in the … (PQC) standards and to accelerate the migration as soon as possible." | 593, 384, 713, 99 (4 lines) |
| p2_anthropic_crypto_research_28jul | anthropic.com/research/discovering-cryptographic-weaknesses (**28 Jul 2026**, HAWK and reduced-round AES) | "Now, we have found that Claude is able to find mathematical flaws in the algorithms themselves." | 593, 1415, 658, 47 |

**No 30 Nov 2026 Anthropic cryptography post was found** on anthropic.com (sitemap, /research, /news and the Frontier Red Team list were checked; the late-November Red Team post is "Finding logic bugs…", 30 Nov, not cryptography). The plan's URL is the **28 Jul** post, about HAWK/AES, not lattices. The 5 Dec joint statement says the weaknesses "are also unrelated to Anthropic's recent papers on lattice cryptography" and links to github.com/anthropics/formal-math/tree/main/lattices (four lattice papers; that README says the algorithms "are not practical for the parameter sets of ML-KEM and ML-DSA"). It gives no publication date, so the script's "at the end of November" is still unsourced. **Flag for L43.**

## P2A builder (L37-L46) · what the cut uses (appended 10 Dec 2026)
| Shot (Part s) | Source | Licence | Notes |
|---|---|---|---|
| P2-002 campus (6.3-10.6) | motion/public/sectionA/a14_campus.mp4 (the approved Part One campus) | own (generated, P1) | Plan fallback: no real hyperscale aerial found. |
| P2-010b park (88.7-92.75) | Pixabay 37359 (assets/broll/P2A-park_37359.mp4), graded -> motion/public/p2a/park.mp4 | Pixabay CL | Also carries "no longer decide anything" (no chamber footage reachable). |
| P2-013a lattice papers (99.4-112.9) | Anthropic, four lattice papers, title pages, "November 2026" (raw.githubusercontent.com/anthropics/formal-math/main/lattices/papers/01..04-*.pdf) -> motion/public/p2a/paper_lattice_*.png | Anthropic research artifact (quoted page images) | Source for L43 "end of November": the papers' own date line reads "November 2026" (month only). |
| P2-014b grid (118.55-121.3) | Pixabay 16707 (RoyBuri), transmission lines to a substation -> motion/public/p2a/grid.mp4 | Pixabay CL | Stand-in for a grid control room (none reachable). |
| P2-015 statements (121.3-147.4) | ONCD/NSA/CISA joint statement PDF, 2 Dec 2026: https://www.whitehouse.gov/wp-content/uploads/2026/12/Encryption-Statement.pdf -> paper_wh_dec2_p1/p2.png · NSA press release (sourcing pass capture, cropped) -> paper_nsa_dec2.png · anthropic.com/news/joint-statement-cryptography (5 Dec) -> paper_labs_dec5.png · anthropic.com/news/joint-statement-post-quantum-cryptography (2 Dec) -> paper_companies_dec2.png | US gov (PD) / quoted pages | Highlight boxes from pdftotext -bbox and the pages' DOM rects. NYT not reachable (proxy); cited in a caption only. |
| P2-017 (147.4-154.95) | Pixabay 76395 (lumosajans), automated liquid handling -> motion/public/p2a/lab.mp4 | Pixabay CL | Replaces the NIAID micrograph (Commons 429). |
| L46a (188.7-197.95) | NASA AV-6 Global Hawk landing, Wallops 2013: images-assets.nasa.gov/video/ARC-20130816-AAV3521-Drone-Returns-After-Studying-Atlantic-Storms (assets/broll/P2/P2A_nasa_globalhawk_AV6.mp4) -> motion/public/p2a/drone.mp4 | NASA, public domain | Stand-in for DVIDS uncrewed-vessel trials. |
| Code shots | MINDS (Takeoff, Tested, Crowd, Rivals), approval log, racing SimGrid (WG4 NOACT gate 1 = 0.45175), lattice, TLS panel, alanine pair, code listing, Earth control net, swarm/sensor map (Natural Earth coastlines) | own | Illustrative ones are captioned so. |
Not obtained (blocked): Minuteman III (IA DOD104670452, PD), Perdix (Commons, 576p), P-8/submarine, NIAID micrograph, USV demonstration (Commons 968332), empty chamber. All need Commons downloads (429 on this IP) or a valid DVIDS key.

## P2A builder, resume pass (10 Dec 2026, appended)
| Shot (Part s) | Source | Licence | Notes |
|---|---|---|---|
| L46a autonomy (188.7-194.0) | DoD "Perdix Swarm Demonstration", China Lake, 25 Oct 2016 (DVIDS 103983712), Commons file "DOD 103983712-1024x576-1769k.webm" (assets/broll/P2/P2A_commons_perdix_DOD103983712.webm), in 49.3 s, out 55.0 s: three F/A-18Fs releasing the swarm -> motion/public/p2a/perdix.mp4 | Public domain (US DoD) | Real autonomous-system test. **1024x576 source, upscaled** (below the 1080p rule; only copy reachable). DoD Directive 3000.09 (25 Jan 2023) cited in the caption only. |
| L46b uncrewed (194.0-198.1) | NASA ARC-20130816-AAV3521 (AV-6 Global Hawk landing, Wallops), in 12.5 s -> motion/public/p2a/drone.mp4 | Public domain (NASA) | 1280x720 source, upscaled. |
| L46c (198.1-204.433) | code (MINDS rivals) | own | No command-centre footage reachable. |
| park / lab | re-graded (previous grades were truncated files): Pixabay 37359 in 0 s, Pixabay 76395 in 0 s | Pixabay CL | single ffmpeg pass (lanczos 1080p, deep-black curve, light grain). |
Blocked this pass: DVIDS API key rejected ("not in a valid format"); DVIDS web pages load but the video host (d34w7g4gy10iej.cloudfront.net) is refused by the session proxy; upload.wikimedia.org still 429 (USV demonstration 968332, Minuteman III, chamber).

## P2B builder (L47-L61, span = Part time - 204.433 s) · what the cut uses (appended 10 Dec 2026)
| Shot (span s) | Source | Licence | Notes |
|---|---|---|---|
| P2-022a White House (11.1-15.0) | Pixabay 239282 (InOldNews), in 2.0 s -> motion/public/p2b/whitehouse.mp4 | Pixabay CL | "The same government". |
| P2-022b Commerce (15.0-18.7) | Commons "United States Department of Commerce - Herbert C. Hoover Building - Washington D.C..jpg" (Tony Webster) -> p2b/commerce.jpg + depth | CC BY 2.0 | 2.5D. BIS named in caption only (page beat dropped per rule). |
| P2-022c plant (18.7-20.65) | Pixabay 29413 (adege), nuclear plant time-lapse, in 0.5 s -> p2b/plant.mp4 | Pixabay CL | Outdoor valley mist (not indoor fog). |
| P2-022d Pentagon (20.65-23.8) | Commons curid 155138685, "An aerial view of the Pentagon, 15 May 2023" (DoD, SSgt John Wright) -> p2b/pentagon.jpg | US gov (DoD); Commons lists CC BY 4.0 | CDAO July 2025 awards in caption. |
| P2-026 chip (45.3-59.0) | Commons "NVIDIA H100 (极客湾Geekerwan) 018.png" (crop, watermark cropped out) -> p2b/chip.jpg | CC BY 3.0 (极客湾 Geekerwan) | Licensed real chip photo, so no Seedream still was made ($0). Read-out drawn in code, illustrative. |
| P2-028 clusters (59.0-69.9) | Epoch AI "GPU Clusters" dataset (418 rows) -> motion/src/p2b/clusters.json | CC BY 4.0 | Rows without a published site (they sit on country centroids in the data: China 188, US 50, Japan 11, Russia 3) drawn as one dashed ring per country. Hidden run illustrative. |
| P2-033a weights (100.0-105.55) | Commons "Frontier supercomputer (10).jpg" (ORNL) -> p2b/hall.jpg | CC BY 2.0 | |
| P2-033b whistleblowers (105.55-108.8) | Commons "Sacramento,-California---State-Capitol.jpg" (Andre m) -> p2b/capitol.jpg | CC BY-SA 3.0 | SB 53 in caption. |
| P2-033c DNA (108.8-111.75) | Pixabay 76396 (lumosajans), gloved hands with pipette racks, in 1.0 s -> p2b/lab.mp4 | Pixabay CL | No DNA-synthesiser footage reachable. |
| P2-033d water (111.75-116.2) | Pixabay 208788 (Ian5152), clarifier, in 2.0 s -> p2b/water.mp4 | Pixabay CL | |
| P2-033e launch (116.2-119.7) | Commons "121102-D-BW835-*" (Minot AFB launch control centre, 2 Nov 2012, DoD photo by Erin A. Kirk-Cuomo) -> p2b/launch.jpg | Public domain (US DoD) | Real officers' hands on the console. |
| P2-034 / P2-048 globes | earth/Earth.tsx (NASA Blue Marble + Black Marble) | NASA, public domain | |
| P2-038b work (157.85-165.9) | Part One clips a01v2_teacher (Pixabay 106705), a01v2_line (Pixabay 271463), a02_welder (Pixabay 135849), regraded cooler -> p2b/work_*.mp4 | Pixabay CL | Plan: "the real Part One work footage, regraded cooler". |
| P2-039 pumpjack (165.9-173.8) | Commons, probably "Lyleton pumpjacks.jpg" (Words in the Wind) -> p2b/pumpjack.jpg | CC BY-SA 4.0 | Matched by pixel size only (6000x4000): **verify** before release. |
| P2-043 trail crew (207.1-212.35) | Commons "Trail Crew (52034081239).jpg" (NPS, Santa Monica Mountains NRA) -> p2b/trail.jpg | Public domain | |
| P2-044 Juneau (212.35-216.5) | Commons "Downtown Juneau, Alaska from the Goldbelt Tram.jpg" (Cullen328) -> p2b/juneau.jpg | CC BY-SA 4.0 | Chosen over Pixabay 100339 (overcast, murky water). |
| P2-045 PFD (216.5-228.4) | data/alaska_pfd_amount_by_year.csv (pfd.alaska.gov) + 2026 = $1,200 incl. $200 energy relief (pfd.alaska.gov home page, 21 Sep 2026). 2008 Alaska Resource Rebate $1,200 and 2022 energy relief $662 marked. | public data | |
| P2-046 zoom-out | Alaska Permanent Fund ~$80 bn (APFC, 2025) vs world labour income ~$58 tn (ILO labour share ~52% x World Bank world GDP 2024) | — | **Both from memory, not fetched** (apfc.org blocked by the proxy): verify the two numbers. |
| P2-049 coin (246.4-251.38) | assets/coin/shots/COIN-TURN_v01.mp4 frames 163-284 (hand-and-sun face at ~2.5 s, turning on), warm sunrise grade -> p2b/coin.mp4 | own | Never lands; dips to black. |
