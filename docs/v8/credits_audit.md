# On-screen credits audit (v8, Geoff's note 2) - LIST ONLY

15 Dec 2026. Nothing changed: no code, media or renders. Audited against the current code in `motion/src`. Spot-checked on `renders/FILM/Dawn_20261215_1229_720p.mp4`.

**Geoff's note:** credits much more subtle, in a bottom corner (not a top corner), no grey background, and as many removed as possible.
**House rules:** footage and photo credits go in the video description (`docs/description_credits.md`). NASA and other agency credits may stay on screen. Data and paper sources stay on screen.

## Counts

| | lines |
|---|---|
| On-screen credit or source lines found (rows below) | **161** |
| REMOVE (the whole line goes; the credit lives in the description) | **20** |
| REMOVE credit / KEEP source (the credit half goes, the paper or data half stays) | **10** |
| KEEP (restyle only, or trimmed to the agency name or a short citation) | **131** (28 of them trimmed) |
| Credits that leave the screen | **30** (20 + 10) |
| Lines left on screen after the change | **141** |

71 rows credit a picture, a clip or an agency, not only data or a paper. Of these, 19 are REMOVE, 10 are split and 28 are trimmed to the agency name. The other 14 stay as they are: they are agency map or data sources such as Blue Marble, NOAA and GISTEMP.

**Two breaches of existing rules, both checked on single frames:**
- **F1 (P3A).** The Pixabay credit "Roque de los Muchachos Observatory, La Palma · Pixabay 29342 (Pentapfel)" is on screen at 16:48. A hand-written div in `p3a/Intro.tsx` skips the `onScreen()` filter.
- **N1 (P4).** "generated still · campuses like xAI's Colossus …" is on screen at 25:39. `p4/kit.tsx` `Context` skips `onScreen()`. The rule (11 Dec) is: "generated still" never appears on screen.

**Credits baked into supplied clips:** none found. Single frames of F31 PBS Terra (25:43.5) and the LUMI install (26:37.5) are clean. The media scripts already crop or trim around every mark:
- F38: GXO sign and corner logo cropped.
- F37: brand mark cropped.
- F16: no-logo copy used, in a range before the cab logo.
- F23: Unitree range ends before the end card.
- Whale clip: cropped clear of its captions.
- F31: the presenters' frames are excluded.

**How times were found.** Section starts are cumulative from `renders/FILM/manifest_20261215_1229.txt`:

| Section | Start |
|---|---|
| SECTION-A | 48.958 |
| SECTION-B | 215.833 |
| SECTION-C | 343.958 |
| P2A | 454.667 |
| P2B | 681.250 |
| P3A | 993.667 |
| P3B | 1208.875 |
| P4 | 1493.708 |
| P5 | 1772.042 |
| P6 | 2090.625 |
| P7 | 2351.250 |
| COIN-END | 2599.417 |

These starts match the manifest's own foley offsets. Shot times come from each Part's shot table and cue helpers (`vo/*/words.json`, the P3B v03 to live warp, the Section A pace warp), evaluated with esbuild. They are accurate to about ±0.3 s. Most lines fade in 0.2-0.6 s after the cut, and many recede to 45-60 % opacity after 4.5 s.

**Frame checks:**
- 4:19.0: B2 grey box, top-right.
- 11:37.5: E2 grey box, top-left.
- 16:48.0: F1.
- 25:39.0: N1.

OPENING and COIN-END have no on-screen credits. The DoomPage and paper pages in the opening are shown documents, not credits. `p7/Close.tsx` deliberately puts no credit over the title.

## Style codes (where each line is now)

| Code | Component (file) | Position and look now (1080p) |
|---|---|---|
| S1 | `Caption` in p2a, p2b, p5, p6, p7 kits; `sectionB/kit.tsx` `top`; `sectionC/ArmLine.tsx` `Cap` | Top-left, x 110, y 172-184 (or the `top` value shown). 17-18 px IBM Plex Mono at 88-92 % opacity, receding to about 50 %. 1-3 px text shadow, no box. |
| S2 | `Caption shade` (`p2a/kit.tsx`, `p2b/kit.tsx`) | As S1 plus a **grey box**, rgba(0,0,0,0.55), padding 6x10. P2B also adds a dark top gradient (`shade` in `p2b/Footage.tsx`). |
| S3 | `Source` (`p3a/Science.tsx`, `p3b/kit.tsx`); `Caption tr` (p2a, p2b, p5) | Top-right, right-aligned, right 64, y 88 (or the y shown). 17-18 px mono at 90 %, shadow, no box. "+ grey box" marks the P2B `tr shade` ones. |
| S4 | `Caption under` (`sectionB/kit.tsx`) | Top-right, right 56, y 82, 17 px mono, **grey box** rgba(0,0,0,0.72), radius 3. |
| S5 | paper chip (`sectionA/PaperPages.tsx`, `sectionA/GoodCard.tsx`) | Top-left, x 52, y 30, 19 px mono, **grey box** rgba(0,0,0,0.78), radius 3. |
| S6 | chart footers: `Caption` (`sectionA/Charts.tsx`), `Src` (`p4/Charts.tsx`, `p4/Fusion.tsx`), inline `Tag` at `SRC_Y` (`p4/Grid.tsx`, `SunPeople.tsx`, `Power.tsx`, `Chip.tsx`, `Compute.tsx`) | SVG text under the chart title, x 110, y 194-206. 16-18 px mono, no box. |
| S7 | `Source` and `Context` (`p4/kit.tsx`) | Top-left edge, x 64, y 40, 19-22 px mono, shadow. |
| S8 | `Source` (`sectionA/voxelKit.tsx`) | Top-left, x 64, y 30, 17 px mono, glow shadow. |
| S9 | `Source under` (`p3b/kit.tsx`) | Top-left, x 112, y 168, 17 px. |
| S10 | inline credit line (`p3b/Firsts.tsx`) | Top-left, x 112, y 52, 17 px mono, no shadow. |
| S11 | inline div (`p3a/Intro.tsx` Observatory) | Top-right, right 64, y 88, 17 px. **Bypasses `onScreen()`.** |
| S12 | inline div (`p2a/DualUseMaps.tsx` C2Battle) | Top-right, right 40, y 17, 14 px. |
| S13 | title-block line (`p5/Plants.tsx`) | Top-left, third line of the title block (y about 140), 16 px. |
| S14 | panel text (`p3b/Outbreak.tsx`) | Inside the bottom info panel (y 728). The panel itself is a dark box. |

## Table

| # | Section | Local (s) | Film | On screen now (as rendered) | Where / style | Kind | Call | Note: new text, description line |
|---|---|---|---|---|---|---|---|---|
| A1 | SECTION-A | 12.6–50.7 | 1:01.6–1:39.7 | 3 lines in turn: "* rough estimate … OWID population; Huberman & Minns hours" (12.6) · "ILO modelled estimates 2026 …" (19.1) · "thinking work = ISCO groups 1-4 … ILO 2026" (35.3) | S8 | data | **KEEP** | restyle only |
| A2 | SECTION-A | 63.2–73.3 | 1:52.2–2:02.3 | "METR Time Horizon 1.1 · frontier models, 50% task success … trend: METR's fit since 2023 …" (2 lines) | S6 | data | **KEEP** | chart footer |
| A3 | SECTION-A | 73.6–79.9 | 2:02.6–2:08.9 | "METR · report published 5 Nov 2026 · metr.org" (A12 paper pages) | S5 | paper | **KEEP** | drop the grey chip; one line bottom-left |
| A4 | SECTION-A | 79.9–84.0 | 2:08.9–2:13.0 | "AECI = Anthropic's version of the Epoch Capabilities Index · scores: Kaplan, Anthropic, 4 Dec 2026 …" (3 lines) | S6 | data / paper | **KEEP** | chart footer |
| A5 | SECTION-A | 84.3–95.0 | 2:13.3–2:24.0 | "Anthropic · AI R&D Risk Update: December 2026 · 10 Dec 2026 · pp. 1, 17, 15" | S5 | paper | **KEEP** | drop the grey chip; one line bottom-left |
| A6 | SECTION-A | 95.0–104.1 | 2:24.0–2:33.1 | "white: Anthropic R&D Automation Index v2026.07 … staff: … (Revelio Labs estimate) … (S-1)" (3 lines) | S6 | data | **KEEP** | chart footer |
| A7 | SECTION-A | 142.8–153.0 | 3:11.8–3:22.0 | "QUOTATION CARD · typeset, not a facsimile · I. J. Good, Advances in Computers 6 (1965), p. 33" (A18 Good card) | S5 | paper | **REMOVE** | duplicate: the card's own typeset footer already cites Good (1965); description: add "I. J. Good, Speculations Concerning the First Ultraintelligent Machine, Advances in Computers 6 (1965)" |
| B1 | SECTION-B | 0.0–41.1 | 3:35.8–4:16.9 | in-chart source tags: "AI Futures Project · ai-2027.com · the milestones in their scenario", "chance that human-level AI exists (AI Impacts survey)" (premise chart) | chart label | data | **KEEP** | direct chart labels, not moved (house rule: label lines directly) |
| B2 | SECTION-B | 41.1–47.2 | 4:16.9–4:23.0 | "Dario Amodei, “Machines of Loving Grace”, Oct 2024" (HallV3, over the generated data-centre hall) | S4 | paper | **KEEP** | frame-checked at film 4:19: grey box top-right; drop the box, bottom-left |
| B3 | SECTION-B | 85.8–99.9 | 5:01.6–5:15.7 | "… 2,250 h a year (full-time) · 2040 population (UN WPP 2024, medium) · simulation" (B8 cubes, 3rd source line) | S8 | data | **KEEP** | restyle only (the two earlier B8 lines are simulation notes) |
| C1 | SECTION-C | 17.1–21.8 | 6:01.1–6:05.8 | "IFR World Robotics 2026: 5.08 million industrial robots … · KUKA KR 10 R1420 (recoloured) · footage: car body shop" | S1 | data (+ footage descriptor) | **KEEP (trim)** | drop "footage: car body shop" (WEF clip already in description) |
| C2 | SECTION-C | 21.8–29.3 | 6:05.8–6:13.3 | "humanoids: Smart Analytics Global, Aug 2026 (…) · model of a generic 60,000-seat stadium … · Apptronik Apollo" | S1 | data | **KEEP** | restyle only |
| C3 | SECTION-C | 42.1–46.0 | 6:26.1–6:30.0 | "McKinsey estimate: actuators (the joints) make up roughly 40–60% … · model: Apptronik Apollo …" | S1 | data | **KEEP** | restyle only |
| C4 | SECTION-C | 51.9–61.1 | 6:35.9–6:45.1 | "solid: IFR, World Robotics 2026, industrial robots in operation, end 2025 · dashed: simulation …" (Fleet chart) | S4 | data | **KEEP** | drop the grey box |
| C5 | SECTION-C | 84.3–102.5 | 7:08.3–7:26.5 | "Amodei: Logan Bartlett Show, Oct 2023 …; Axios AI+ Summit … · Musk … · bridge: Eurocode EN 1990 … · airliner: IATA Safety Report 2024 …" (2 lines, odds strip) | S1 | paper / data | **KEEP** | restyle only |
| D1 | P2A | 67.4–79.5 | 8:42.1–8:54.2 | "Anthropic, Alignment Risk Update: December 2026, p. 34 · leaked-answer coding task: 59% … · tries: illustrative" | S3 | paper | **KEEP** | restyle only |
| D2 | P2A | 92.5–97.4 | 9:07.2–9:12.1 | "Anthropic, Alignment Risk Update: December 2026 (10 Dec), p. 11 · stream and reader: illustrative" | S3 | paper | **KEEP** | restyle only |
| D3 | P2A | 120.3–136.1 | 9:35.0–9:50.8 | "Anthropic · four papers on lattice problems, dated November 2026 … github.com/anthropics/formal-math …" | S1 (y 150) | paper | **KEEP** | restyle only |
| D4 | P2A | 136.1–138.9 | 9:50.8–9:53.6 | "Redrawn from a browser's Security panel for an HTTPS login · X25519MLKEM768 …" | S1 (y 40) | source note | **KEEP** | restyle only |
| D5 | P2A | 141.8–168.9 | 9:56.5–10:23.6 | 4 lines in turn: ONCD/NSA/CISA joint statement (141.8) · NSA press release (151.6) · NYT report + labs' statement (157.6) · post-quantum joint statement (164.5) | S1 (y 150) | paper | **KEEP** | restyle only |
| D6 | P2A | 168.9–176.4 | 10:23.6–10:31.1 | "Illustrative · a real precedent: Urbina et al., Nature Machine Intelligence (2022) …" | S1 (y 104) | paper | **KEEP** | restyle only |
| D7 | P2A | 176.4–186.0 | 10:31.1–10:40.7 | "Adamala et al., 'Confronting risks of mirror life', Science, December 2024 · alanine …" | S3 (y 40) | paper | **KEEP** | restyle only |
| D8 | P2A | 186.0–189.5 | 10:40.7–10:44.2 | "Illustrative code · a real case: Google's Big Sleep … CVE-2025-6965 (July 2025)" | S1 | source note | **KEEP** | restyle only |
| D9 | P2A | 189.5–193.0 | 10:44.2–10:47.7 | "Illustrative list of recognised dual-use concerns … sources: NTI, DHS, IMF …" | S3 (y 64) | data | **KEEP** | restyle only |
| D10 | P2A | 193.0–196.2 | 10:47.7–10:50.9 | "Illustrative exercise: fictional forces, real terrain (Upper Palatinate, DE) · relief SRTM · roads Natural Earth · NATO APP-6" | S12 | data | **KEEP** | restyle only |
| D11 | P2A | 196.2–201.1 | 10:50.9–10:55.8 | "Illustrative · bathymetry: GEBCO/ETOPO via AWS Terrain Tiles · … Natural Earth · NATO APP-6 · … ANU NSC (2020)" | S1 (y 234) | data | **KEEP** | restyle only (the F34 USS Toledo clip in the contact card has no on-screen credit) |
| D12 | P2A | 201.1–210.0 | 10:55.8–11:04.7 | "Illustration: every face and voice is synthetic … Salvi et al. … Nature Human Behaviour, 2025", then "Illustrative numbers · troll farm: IRA (US Senate Intelligence Committee, 2019)" | S3 (y 64) | paper | **KEEP** | restyle only |
| D13 | P2A | 210.6–215.8 | 11:05.3–11:10.5 | "US DoD Directive 3000.09 (2023): autonomous weapon systems must allow … · footage: Perdix autonomous drone swarm test, China Lake, 2016 (US DoD)" | S2 | agency footage + policy source | **KEEP (trim)** | → "DoD Directive 3000.09 (2023) · footage: US DoD"; drop the box. Description: add Perdix (DoD/DVIDS 103983712, public domain) |
| D14 | P2A | 216.1–219.7 | 11:10.8–11:14.4 | "An uncrewed Global Hawk lands with no one aboard · NASA, Wallops, 2013" | S2 | agency | **KEEP (trim)** | → "NASA"; drop the box. Description: add NASA ARC-20130816-AAV3521 |
| E1 | P2B | 0.3–11.1 | 11:21.5–11:32.4 | "Illustrative: capabilities as branches of one network · sources: Anthropic research post · NSA advisory, 2 Dec 2026 · … New York Times" | S3 (y 40) | paper | **KEEP** | restyle only |
| E2 | P2B | 15.0–18.7 | 11:36.2–11:40.0 | "US Department of Commerce, Washington (photo: Tony Webster, CC BY 2.0) · its Bureau of Industry and Security runs US export controls …" | S2 | photo credit (+ context) | **REMOVE** | frame-checked at film 11:37: grey box top-left. Description: add "US Department of Commerce, Herbert C. Hoover Building: Tony Webster, CC BY 2.0, via Wikimedia Commons" |
| E3 | P2B | 20.7–23.7 | 11:42.0–11:45.0 | "The Pentagon, 15 May 2023 (DoD photo, Staff Sgt. John Wright) · CDAO frontier-AI awards to four labs, July 2025" | S2 | agency photo + source | **KEEP (trim)** | → "DoD photo · CDAO awards, July 2025"; drop the box. Description: add the full DoD credit |
| E4 | P2B | 32.4–45.1 | 11:53.6–12:06.4 | "Anthropic, AI R&D Risk Update: December 2026 (10 Dec), pp. 20-21 · day cells …: illustrative" | S3 + grey box (y 44) | paper | **KEEP** | drop the box |
| E5 | P2B | 45.4–61.0 | 12:06.6–12:22.2 | "Median delay in the fastest-takeoff cases · Jones et al., Anthropic Institute Working Paper 2026-04, Table 1 …" | S1 | paper | **KEEP** | restyle only |
| E6 | P2B | 73.5–87.7 | 12:34.8–12:49.0 | "Read-out illustrative. Proposals: CNAS … (2024); US Chip Security Act (bill, 2025). Photo: NVIDIA H100, 极客湾 Geekerwan, CC BY 3.0 (Wikimedia Commons)." | S1 | paper + photo credit | **REMOVE credit / KEEP source** | drop the "Photo: …" sentence (p2b/media.ts CHIP.credit). Description: add "NVIDIA H100: 极客湾 Geekerwan, CC BY 3.0, via Wikimedia Commons" |
| E7 | P2B | 87.7–99.4 | 12:49.0–13:00.6 | "Epoch AI, GPU Clusters dataset (CC BY 4.0): 418 clusters …", then "CTBT International Monitoring System … CTBTO IMS map (Aug 2021) …" | S1 | data | **KEEP** | restyle only |
| E8 | P2B | 103.4–112.3 | 13:04.6–13:13.5 | "Illustrative. Jointly designed off-chip sensors … (US–China verification paper, SAIF et al., Nov 2026); seals and cameras as IAEA …" | S3 (y 40) | paper | **KEEP** | restyle only |
| E9 | P2B | 127.5–133.0 | 13:28.8–13:34.2 | "Illustrative. Cryptographic proofs … (US–China verification paper, SAIF et al., Nov 2026)." | S1 | paper | **KEEP** | restyle only |
| E10 | P2B | 143.2–148.0 | 13:44.5–13:49.2 | "Anthropic, AI R&D Risk Update: December 2026 (10 Dec), p. 21 · lab and evaluators: illustrative" | S3 + grey box | paper | **KEEP** | drop the box |
| E11 | P2B | 148.0–153.3 | 13:49.2–13:54.5 | "Frontier supercomputer hall, Oak Ridge National Laboratory (ORNL, CC BY 2.0)" | S2 | photo credit | **REMOVE** | description: add "Frontier supercomputer: Oak Ridge National Laboratory, CC BY 2.0, via Wikimedia Commons" |
| E12 | P2B | 153.3–156.8 | 13:54.5–13:58.0 | "California State Capitol, Sacramento (photo: Andre m, CC BY-SA 3.0) · California's SB 53 (2025) protects whistleblowers …" | S2 | photo credit + source | **REMOVE credit / KEEP source** | → "California SB 53 (2025)". Description: add "California State Capitol: Andre m, CC BY-SA 3.0, via Wikimedia Commons" |
| E13 | P2B | 156.8–159.4 | 13:58.0–14:00.6 | "Lab work with pipette racks · US framework for nucleic-acid synthesis screening (OSTP, 2024)" | S2 | stock-clip descriptor + source | **REMOVE credit / KEEP source** | → "OSTP nucleic-acid synthesis screening framework (2024)" (Pixabay 76396 already in description) |
| E14 | P2B | 163.7–167.7 | 14:05.0–14:09.0 | "Missile launch control centre, Minot Air Force Base, 2012 (DoD photo) · US-China leaders' statement on human control, Nov 2024" | S2 | agency photo + source | **KEEP (trim)** | → "DoD photo · US–China leaders' statement, Nov 2024"; drop the box. Description: add the DoD credit (Erin A. Kirk-Cuomo, 2012) |
| E15 | P2B | 167.7–203.6 | 14:09.0–14:44.9 | "Illustrative (this film's proposal) … Map: NASA Blue Marble, north-polar view.", then "US–China AI dialogue, September 2026 … Map: NASA Blue Marble …" | S3 (y 40) | agency + source | **KEEP** | restyle only |
| E16 | P2B | 203.9–210.0 | 14:45.1–14:51.2 | "Premise dates as in Part One (AI 2027 scenario; Anthropic economists, Dec 2026) · illustrative" | S1 | data | **KEEP** | restyle only |
| E17 | P2B | 221.9–226.0 | 15:03.1–15:07.2 | "An oil refinery · 'The Intelligence Curse', L. Drago and R. Laine (2025)" | S2 | stock-clip descriptor + paper | **REMOVE credit / KEEP source** | → "'The Intelligence Curse', Drago and Laine (2025)"; drop the box (Pixabay 67364 already in description) |
| E18 | P2B | 268.7–273.2 | 15:50.0–15:54.5 | "Juneau, Alaska (photo: Cullen328, CC BY-SA 4.0)" | S2 | photo credit | **REMOVE** | description: add "Downtown Juneau, Alaska: Cullen328, CC BY-SA 4.0, via Wikimedia Commons" |
| E19 | P2B | 273.2–286.0 | 15:54.5–16:07.2 | "Alaska Permanent Fund Dividend, pfd.alaska.gov …", then "Fund: APFC … Labour income: ILO … × World Bank …" (PFD chart) | S1 | data | **KEEP** | restyle only |
| E20 | P2B | 296.7–304.7 | 16:18.0–16:26.0 | "Earth: NASA Blue Marble and Black Marble" (dawn globe) | S3 (y 40) | agency | **KEEP** | restyle only |
| F1 | P3A | 13.6–17.5 | 16:47.3–16:51.2 | "Roque de los Muchachos Observatory, La Palma · Pixabay 29342 (Pentapfel)" | S11 | footage credit (Pixabay) | **REMOVE** | BREACH: a hand-written div in p3a/Intro.tsx that skips onScreen(), so the Pixabay credit is on screen (frame-checked at film 16:48). Already in the description |
| F2 | P3A | 88.2–96.1 | 18:01.9–18:09.8 | "A pipetting robot runs assays in an automated lab" (the "Pixabay 76395" half is filtered) | S3 | stock-clip descriptor | **REMOVE** | already in the description |
| F3 | P3A | 96.6–105.3 | 18:10.3–18:19.0 | "Illustration of inverse design · structure: Materials Project mp-5229 (CC BY 4.0) · Sr ink, Ti violet, O white" | S3 | data | **KEEP** | restyle only |
| F4 | P3A | 115.8–130.8 | 18:29.5–18:44.5 | "A dilution refrigerator, the cryostat a superconducting quantum computer runs in · UCL London Centre for Nanotechnology · CC BY 2.0" | S3 | photo credit | **REMOVE** | description: add "Dilution refrigerator: UCL London Centre for Nanotechnology, CC BY 2.0" |
| F5 | P3A | 153.9–192.8 | 19:07.6–19:46.5 | "Phase II to III, 2011–2020: 28.9% (BIO, Informa & QLS …, 2021) · trial size: US FDA · forecast: the film's scenario" | S3 (y 22) | data | **KEEP** | restyle only |
| F6 | P3A | 192.8–204.4 | 19:46.5–19:58.1 | "Brain: MNI ICBM152 template (McConnell Brain Imaging Centre) … · counts: Siletti et al., Science 2023 …" | S3 | data / paper | **KEEP** | restyle only |
| F7 | P3A | 204.4–207.6 | 19:58.1–20:01.3 | "Willett et al., A high-performance speech neuroprosthesis, Nature 2023 · Supplementary Video 1 · CC BY 4.0" | S3 | paper (its own footage) | **KEEP (trim)** | → "Willett et al., Nature 2023"; description: add the supplementary-video credit (CC BY 4.0) |
| F8 | P3A | 207.6–215.2 | 20:01.3–20:08.9 | "Lorach et al., Walking naturally after spinal cord injury …, Nature 2023 · Supplementary Video 2 · CC BY 4.0" | S3 | paper (its own footage) | **KEEP (trim)** | → "Lorach et al., Nature 2023"; description: add the supplementary-video credit |
| G1 | P3B | 0.3–12.6 | 20:09.2–20:21.5 | "Red blood cell infected with malaria parasites, scanning electron micrograph · NIAID, public domain" | S3 | agency | **KEEP (trim)** | → "NIAID". Description: add the NIAID credit |
| G2 | P3B | 12.6–23.6 | 20:21.5–20:32.5 | "Debug (Verily) mosquito rearing, sorting and release · machine-vision overlay illustrative · Crawford et al., Nature Biotechnology 2020", then "Data: Crawford et al., … Suppl. Table 5" | S3 (w 760) | footage descriptor + paper | **REMOVE credit / KEEP source** | drop "Debug (Verily) mosquito rearing, sorting and release" (supplied F09; in the description) |
| G3 | P3B | 23.6–32.2 | 20:32.5–20:41.1 | "Deaths: WHO Global Health Observatory via Our World in Data (2024 estimates) · push-back illustrative …" | S3 | data | **KEEP** | restyle only |
| G4 | P3B | 32.2–40.2 | 20:41.1–20:49.1 | "Model: drive allele p′ = … · caged trials: Kyrou et al. 2018; Hammond et al. 2021" | S3 | paper | **KEEP** | restyle only |
| G5 | P3B | 40.2–45.8 | 20:49.1–20:54.7 | "Under-five share: WHO World Malaria Report · push-back simulated …" | S3 (y 150) | data | **KEEP** | restyle only |
| G6 | P3B | 48.4–51.1 | 20:57.3–20:60.0 | "Mycobacterium tuberculosis, scanning electron micrograph" (picture label; CDC PHIL / Janice Carr image) | S3 | picture descriptor | **REMOVE** | description: add "M. tuberculosis SEM: CDC PHIL / Janice Carr, public domain" |
| G7 | P3B | 51.1–54.5 | 20:60.0–21:03.4 | "Today: WHO consolidated TB guidelines (…; Dorman et al., NEJM 2021) · forecast: this film's scenario" | S3 | data / paper | **KEEP** | restyle only |
| G8 | P3B | 56.6–60.8 | 21:05.5–21:09.7 | "Discovery years: Hutchings, Truman & Wilkinson, Curr Opin Microbiol 2019 · after today: this film's scenario" | S3 | paper | **KEEP** | restyle only |
| G9 | P3B | 61.1–72.4 | 21:10.0–21:21.3 | "A busy clinic" (the "Pixabay video 83596" half is filtered) | S3 | stock-clip descriptor | **REMOVE** | already in the description |
| G10 | P3B | 72.6–86.7 | 21:21.5–21:35.6 | "Illustrative app and patient · papers real: KDIGO 2024 · Nderitu et al. 2013 · CKD Prognosis Consortium 2010 · record count: PubMed (US NLM)" | S3 (w 900) | paper / data | **KEEP** | restyle only |
| G11 | P3B | 91.7–102.9 | 21:40.6–21:51.8 | "Illustrative person and devices · … threshold: WHO impaired fasting glucose, 6.1 mmol/L" | S3 | data | **KEEP** | restyle only |
| G12 | P3B | 102.9–110.2 | 21:51.8–21:59.1 | "… real sites: WastewaterSCAN (US), NICD (South Africa), ESR (New Zealand) · outbreak illustrative" (inside the sewage-sequencing panel) | S14 | data | **KEEP** | part of an info panel; leave in the panel (no change) |
| G13 | P3B | 110.5–115.4 | 21:59.4–22:04.3 | "Air-handling units on a building roof" (the "hpgruesen, Pixabay" half is filtered) | S3 | stock-photo descriptor | **REMOVE** | already in the description (Pixabay photo 2560454) |
| G14 | P3B | 115.7–118.7 | 22:04.6–22:07.6 | "A gynaecology consultation" (Pixabay 49816 filtered) | S3 | stock-clip descriptor | **REMOVE** | already in the description |
| G15 | P3B | 119.0–122.1 | 22:07.9–22:11.0 | "A consultation" (Pixabay 94427 filtered) | S3 | stock-clip descriptor | **REMOVE** | already in the description |
| G16 | P3B | 122.3–129.4 | 22:11.2–22:18.3 | "Endometriosis in the wall of a fallopian tube, micrograph, H&E stain · Ed Uthman, CC BY 2.0 · prevalence: WHO fact sheet, endometriosis" | S3 | photo credit + source | **REMOVE credit / KEEP source** | → "prevalence: WHO fact sheet" (Uthman already in the description) |
| G17 | P3B | 129.7–143.8 | 22:18.6–22:32.7 | "WHO fact sheet: endometriosis (2023) · delay as reported … (Agarwal et al., AJOG 2019) …" | S3 | data / paper | **KEEP** | restyle only |
| G18 | P3B | 143.8–149.9 | 22:32.7–22:38.8 | "Deaths: WHO cervical cancer fact sheet (2022: ~350,000 …) · the fall: simulation" | S3 | data | **KEEP** | restyle only |
| G19 | P3B | 149.9–152.2 | 22:38.8–22:41.1 | "Pap smear drawn in code · vaccination, Odisha, India · DFID, CC BY-SA 2.0" | S3 | photo credit | **REMOVE** | description: add "Vaccination in Odisha: DFID, CC BY-SA 2.0, via Wikimedia Commons" |
| G20 | P3B | 155.9–165.1 | 22:44.8–22:54.0 | "Real patient images, credits in the description · deaths: WHO Global Health Estimates 2021" | S3 | pointer + data | **REMOVE credit / KEEP source** | → "deaths: WHO Global Health Estimates 2021" (images already in the description) |
| G21 | P3B | 165.1–178.4 | 22:54.0–23:07.3 | "Amlodipine 3D structure computed with RDKit · WHO Model List of Essential Medicines", then "Control today: WHO Global report on hypertension 2025 …" | S3 | data | **KEEP** | restyle only |
| G22 | P3B | 178.4–183.8 | 23:07.3–23:12.7 | "Human liver tissue, H&E stain · Mikael Häggström, Wikimedia Commons, CC0 · dates: expert forecasts, read against this film's timeline" | S10 | photo credit + note | **REMOVE credit / KEEP source** | keep only "dates: expert forecasts" for the whole gallery. Description: add Häggström (CC0) |
| G23 | P3B | 183.8–188.8 | 23:12.7–23:17.7 | "Blood samples in a clinic · dates: expert forecasts …" (Pixabay 143379 filtered) | S10 | stock-clip descriptor | **REMOVE** | already in the description |
| G24 | P3B | 188.8–194.5 | 23:17.7–23:23.4 | "Human pancreatic islet, stained · Afferent, Wikimedia Commons, CC BY-SA 3.0 · dates: …" | S10 | photo credit | **REMOVE** | description: add "Human pancreatic islet: Afferent, CC BY-SA 3.0, via Wikimedia Commons" |
| G25 | P3B | 194.5–197.0 | 23:23.4–23:25.9 | "Beating cardiomyocyte microtissue · dates: …" (Pixabay 17799 filtered) | S10 | stock-clip descriptor | **REMOVE** | already in the description |
| G26 | P3B | 197.0–200.5 | 23:25.9–23:29.4 | "HIV particles (yellow) on a human H9 T cell, scanning electron micrograph · NIH, public domain · dates: …" | S10 | agency | **KEEP (trim)** | → "NIH" |
| G27 | P3B | 200.5–206.8 | 23:29.4–23:35.7 | "Cancer cells · Dr. Cecil Fox, National Cancer Institute, public domain · dates: …" | S10 | agency | **KEEP (trim)** | → "National Cancer Institute". Description: add Cecil Fox, NCI |
| G28 | P3B | 206.8–219.7 | 23:35.7–23:48.6 | "Simulation: typical good run … · expected deaths 2040: UN WPP 2024 medium" (deaths averted chart) | S3 | data | **KEEP** | restyle only |
| G29 | P3B | 219.7–227.2 | 23:48.6–23:56.1 | "Measured: UN World Population Prospects 2024 via Our World in Data …" (life expectancy chart) | S3 | data | **KEEP** | restyle only |
| G30 | P3B | 227.2–236.1 | 23:56.1–24:05.0 | "Life expectancy: UN WPP 2024 via Our World in Data · the gain: simulation" | S3 (y 150) | data | **KEEP** | restyle only |
| G31 | P3B | 248.7–256.2 | 24:17.6–24:25.1 | "Macip et al., 'Gene therapy-mediated partial reprogramming …', Cellular Reprogramming, 2024 · …" | S3 (y 150) | paper | **KEEP** | restyle only |
| G32 | P3B | 256.2–265.3 | 24:25.1–24:34.2 | "Fundus photograph: National Eye Institute, NIH, public domain · whole-body radiograph rendered from BodyParts3D anatomy (DBCLS) · the reset: illustrative" | S9 | agency + model credit | **KEEP (trim)** | → "Fundus: National Eye Institute · the reset: illustrative" (BodyParts3D already in the description) |
| G33 | P3B | 265.3–276.2 | 24:34.2–24:45.1 | "Estimates · cancer: Olshansky, Carnes & Cassel, Science 1990 · … UN WPP 2024" (ageing chart) | S3 | paper / data | **KEEP** | restyle only |
| H1 | P4 | 9.6–13.3 | 25:03.3–25:07.0 | "Chips: a new data-centre GPU generation each year (Nvidia roadmap 2024–28) · gas plants: …" | S6 (y 206) | data | **KEEP** | chart footer |
| H2 | P4 | 13.3–40.1 | 25:07.0–25:33.8 | 3 lines in turn: "Data centres: IEA, Energy and AI (2025) … · Earth: NASA Blue Marble" · (22.5) "China: WRI Global Power Plant Database v1.3, CC BY 4.0 … Ember" · (27.4) "Simulation (Pact) … now: Ember" | S6 | data + agency | **KEEP** | chart footer |
| H3 | P4 | 51.3–71.6 | 25:45.0–26:05.3 | "Gas plant design life about 40 years (IEA) · CO₂ remaining: IPCC … (Joos et al. 2013) …" | S6 | data / paper | **KEEP** | chart footer |
| H4 | P4 | 76.5–86.5 | 26:10.2–26:20.2 | "Electricity from new plants: Lazard LCOE (v14, v15) … · record: Al Shuaibah PV tender …" | S6 | data | **KEEP** | chart footer |
| H5 | P4 | 86.5–99.7 | 26:20.2–26:33.4 | "Capacity: IRENA; 2025–26 estimates: SolarPower Europe … · Ember …" | S6 | data | **KEEP** | chart footer |
| H6 | P4 | 112.1–120.2 | 26:45.8–26:53.9 | "Map: Natural Earth · demand texture: NASA night lights · … illustrative · flows: DC power-flow solution" | S6 | data + agency | **KEEP** | chart footer |
| H7 | P4 | 126.4–131.7 | 27:00.1–27:05.4 | "Best lithium-ion cells … (maker specs) · humanoid robots … (maker specs) · ×2 by the mid-2030s: simulation" | S6 | data | **KEEP** | chart footer |
| H8 | P4 | 136.7–145.6 | 27:10.4–27:19.3 | "Global Solar Atlas 2.0, World Bank / ESMAP / Solargis (CC BY 4.0) … · lights: NASA Black Marble" | S6 | data + agency | **KEEP** | chart footer |
| H9 | P4 | 145.6–156.0 | 27:19.3–27:29.7 | "IEA, Electricity Grids and Secure Energy Transitions (2023): ~80 million km … · Earth–Sun 149.6 million km" | S6 (18 px) | data | **KEEP** | chart footer |
| H10 | P4 | 156.0–170.0 | 27:29.7–27:43.7 | "Terrain: SRTM (AWS Terrain Tiles) · SunZia: proposed 2006 (BLM) … · AI survey: simulation" | S6 | data | **KEEP** | chart footer |
| H11 | P4 | 182.5–189.4 | 27:56.2–28:03.1 | "Map: Natural Earth · in service: European interconnectors … · dashed: illustrative routes" | S6 | data | **KEEP** | chart footer |
| H12 | P4 | 196.8–219.5 | 28:10.5–28:33.2 | 4 lines in turn: Mirhoseini et al., Nature 2021 · JEDEC HBM3 … · co-packaged optics (Nvidia, Broadcom 2025) · Ahmed et al., Nature 2025; Clements et al. 2016 | S6 | paper | **KEEP** | chart footer |
| H13 | P4 | 225.7–236.9 | 28:39.4–28:50.6 | "Landauer's limit … (Landauer 1961; Bennett 1973) · drawing illustrative" | S6 | paper | **KEEP** | chart footer |
| H14 | P4 | 245.9–252.0 | 28:59.6–29:05.7 | "Plasma in a tokamak · Sun's core ≈ 15 million °C (NASA) · tokamak plasmas ≈ 150 million °C (ITER Organization)" | S7 | data (+ picture label) | **KEEP (trim)** | drop the picture label "Plasma in a tokamak" (supplied F12) |
| H15 | P4 | 252.0–262.1 | 29:05.7–29:15.8 | "Degrave et al., Nature 602, 414–419 (2022): one learned controller (EPFL, DeepMind) …" | S6 | paper | **KEEP** | chart footer |
| H16 | P4 | 262.1–270.0 | 29:15.8–29:23.7 | "Records and Q contours: Wurzel & Hsu, Phys. Plasmas 29, 062103 (2022) …" | S6 | paper | **KEEP** | chart footer |
| I1 | P5 | 16.0–25.1 | 29:48.0–29:57.1 | "US Council on Environmental Quality, 'Environmental Impact Statement Timelines (2010-2018)', 2020: 4.5 years on average …" (lands on "five") | S1 | agency report / data | **KEEP** | restyle only |
| I2 | P5 | 25.4–30.5 | 29:57.4–30:02.5 | "Jebel Ali port and free zone from the International Space Station, 10 June 2025 (NASA iss073e0247372)" | S1 (y 124) | agency | **KEEP (trim)** | → "NASA / ISS" |
| I3 | P5 | 48.5–51.0 | 30:20.5–30:23.0 | "Technicians at a ring-welding fixture, NASA Michoud Assembly Facility, Aug 2026 (NASA)" | S1 | agency | **KEEP (trim)** | → "NASA" |
| I4 | P5 | 61.6–69.3 | 30:33.6–30:41.3 | "Simulation … robots built a year … · cars and trucks: about 90 million a year (OICA, 2024)" | S1 | data | **KEEP** | restyle only |
| I5 | P5 | 69.7–80.3 | 30:41.7–30:52.3 | "30-50 %: this film's scenario (McKinsey 2019 puts modular savings at up to 20 % today)" | S1 | data | **KEEP** | restyle only |
| I6 | P5 | 125.2–136.6 | 31:37.2–31:48.6 | "Molten oxide electrolysis: Allanore, Yin and Sadoway, Nature 497 … (2013); pilot cells by Boston Metal …" | S1 | paper | **KEEP** | restyle only |
| I7 | P5 | 140.2–154.6 | 31:52.2–32:06.6 | "Plants: Spatial Finance Initiative GeoAsset (…CC0; … CC BY 4.0 …) · CO₂ shares: worldsteel, IEA; Chatham House 2018 …" (third line of the title block) | S13 | data | **KEEP** | restyle only |
| I8 | P5 | 166.9–172.9 | 32:18.9–32:24.9 | "2.1 billion: WHO/UNICEF Joint Monitoring Programme, 2025" | S1 | data | **KEEP** | restyle only |
| I9 | P5 | 172.9–190.2 | 32:24.9–32:42.2 | "Hassyan IWP, Dubai (DEWA, 2023 award): $0.365/m³ · … (World Bank …, 2019) · mid-2030s: this film's scenario" | S1 | data | **KEEP** | restyle only |
| I10 | P5 | 190.5–197.3 | 32:42.5–32:49.3 | "Almería from the International Space Station, Feb 2004 (NASA ISS008-E-14686) · 60 ¢: about €0.45-0.53/m³ (University of Almería; Carboneras plant)" | S1 | agency + data | **KEEP (trim)** | → "NASA / ISS · 60 ¢: University of Almería" |
| I11 | P5 | 197.6–198.4 | 32:49.6–32:50.4 | "Almería, Landsat 9, 24 May 2022 (NASA Earth Observatory)" (on screen under 1 s) | S1 | agency | **REMOVE** | a sub-second flash; already in the description |
| I12 | P5 | 220.8–226.5 | 33:12.8–33:18.5 | "This film's scenario (late 2030s) … · compare IEA Global Critical Minerals Outlook 2024 …" | S1 | data | **KEEP** | restyle only |
| I13 | P5 | 252.2–254.5 | 33:44.2–33:46.5 | "FAO, FAOSTAT livestock primary, 2022 (≈ 76 billion chickens) · factory-farm share: Sentience Institute …" | S1 | data | **KEEP** | restyle only |
| I14 | P5 | 264.0–267.8 | 33:56.0–33:59.8 | "Artemis II launch, Kennedy Space Center, 1 April 2026 (NASA)" | S1 | agency | **KEEP (trim)** | → "NASA" |
| I15 | P5 | 268.0–273.1 | 34:00.0–34:05.1 | "Orion and the Moon, Artemis II flight day 6, April 2026 (NASA)" | S3 (y 64) | agency | **KEEP (trim)** | → "NASA" |
| I16 | P5 | 273.4–282.8 | 34:05.4–34:14.8 | "The Moon's south pole, LRO mosaic (NASA/GSFC/Arizona State University) · NASA Moon Base plans; CNSA statement on the ILRS" | S1 | agency + source | **KEEP (trim)** | → "LRO: NASA/GSFC/ASU · NASA Moon Base plans; CNSA ILRS statement" |
| I17 | P5 | 282.8–291.5 | 34:14.8–34:23.5 | "Escape energy = v²/2: … (NASA planetary fact sheets) …" | S1 | data | **KEEP** | restyle only |
| I18 | P5 | 291.7–294.8 | 34:23.7–34:26.8 | "RASSOR regolith excavator in a test bin, Kennedy Space Center (NASA)" | S1 | agency | **KEEP (trim)** | → "NASA" |
| I19 | P5 | 307.7–312.1 | 34:39.7–34:44.1 | "Ground-laser debris removal: NASA OTPS study (Colvin & Locke, 2024) · laser: NASA Goddard Laser Ranging Facility (NASA)" | S1 | agency + paper | **KEEP (trim)** | → "NASA OTPS (Colvin & Locke, 2024) · photo: NASA Goddard" |
| I20 | P5 | 312.4–318.6 | 34:44.4–34:50.6 | "Caltech's MAPLE beamed power in orbit and detected it on Earth in 2023" | S1 | source note | **KEEP** | restyle only |
| J1 | P6 | 3.9–8.9 | 34:54.5–34:59.5 | "NASA GISS Surface Temperature Analysis (GISTEMP v4), via NASA Scientific Visualization Studio (5603) · smoothed, five-year means · grey: no data" | S1 (w 720) | agency data | **KEEP** | restyle only |
| J2 | P6 | 8.9–16.3 | 34:59.5–35:06.9 | "Global Carbon Budget 2025 (Friedlingstein et al., ESSD), via Our World in Data …" | S1 | data | **KEEP** | restyle only |
| J3 | P6 | 16.3–32.1 | 35:06.9–35:22.7 | "Met Office HadCRUT5, via Our World in Data · … WMO …; Copernicus …", then "Hansen et al. 2025, 'Global warming has accelerated' …" | S1 | data / paper | **KEEP** | restyle only |
| J4 | P6 | 32.1–52.8 | 35:22.7–35:43.4 | "Measured: Global Carbon Budget 2025 · dashed: this film's simulation …" (also P6-018 removal, 175.7-186.1) | S1 | data | **KEEP** | restyle only |
| J5 | P6 | 52.8–68.5 | 35:43.4–35:59.1 | "Kong et al. 2026 (Zenodo 19898481), 15 CMIP6 models … · physiology: Vecellio et al. 2022 · population: UN WPP 2024" | S1 | paper / data | **KEEP** | restyle only |
| J6 | P6 | 73.0–82.3 | 36:03.6–36:12.9 | "Surface currents from an ocean model · weakening: IPCC AR6, low confidence" | S1 | data (NASA SVS picture uncredited) | **KEEP** | restyle only; optional → "currents: NASA SVS / ECCO · weakening: IPCC AR6" |
| J7 | P6 | 82.6–94.4 | 36:13.2–36:25.0 | "Illustrative forecasts. Model: … after GraphCast (Lam et al., Science 2023) … · Phoenix street grid drawn, not mapped" | S1 (y 112) | paper | **KEEP** | restyle only |
| J8 | P6 | 119.4–127.1 | 36:50.0–36:57.7 | "Contrails are ice, not aerosol · jets: Duffey et al. 2025, Earth's Future (≈ 13 km near 60° N/S)" | S1 | paper | **KEEP** | restyle only (supplied F22 footage, in the description) |
| J9 | P6 | 127.3–130.4 | 36:57.9–37:01.0 | "Earth's limb at sunset from the Space Shuttle, STS-52, 1992 (NASA sts052-15-007)" | S1 | agency | **KEEP (trim)** | → "NASA" |
| J10 | P6 | 139.0–143.4 | 37:09.6–37:14.0 | "Aerosol: NASA SAGE II, 1020 nm optical depth (NASA Earth Observatory), redrawn · SO₂: Bluth et al. 1992 · cooling: Hansen et al. 1992; USGS Fact Sheet 113-97" | S1 | agency data + paper | **KEEP** | restyle only |
| J11 | P6 | 143.4–168.1 | 37:14.0–37:38.7 | "Measured: HadCRUT5 · dashed: this film's simulation (two-box energy balance …)" | S1 | data | **KEEP** | restyle only |
| J12 | P6 | 212.7–215.0 | 38:23.3–38:25.6 | "Surface of 1 m³ cut into cubes of side d … Beerling et al. 2020 (Nature)" | S1 | paper | **KEEP** | restyle only |
| J13 | P6 | 215.5–222.0 | 38:26.1–38:32.6 | "Farmland beside Calcite quarry, Rogers City, Michigan, from the ISS, May 2006 (NASA ISS013-E-14843) · square to scale, ≈ 6 m per pixel" | S1 (y 206) | agency | **KEEP (trim)** | → "NASA / ISS · square to scale" |
| J14 | P6 | 222.0–240.0 | 38:32.6–38:50.6 | "CO₂: NOAA GML monthly means, Mar 1958 to Oct 2026 … · dashed: this film's simulation …" | S1 | agency data | **KEEP** | restyle only |
| J15 | P6 | 240.0–248.1 | 38:50.6–38:58.7 | "NASA Blue Marble · 20 billion t ÷ 40 t/ha = 5 million km² … · world cropland … (FAO) …" | S1 | agency + data | **KEEP** | restyle only |
| J16 | P6 | 248.1–254.9 | 38:58.7–39:05.5 | "Mining: UNEP IRP Global Resources Outlook 2024 (2020) + coal, IEA 2025 · rock: film estimate …" | S1 | data | **KEEP** | restyle only |
| K1 | P7 | 14.3–21.9 | 39:25.6–39:33.2 | "A natural-gas combined-cycle power plant (Wikimedia Commons, 'A view from a natural gas combined cycle power plant', CC BY-SA 4.0)" | S1 | photo credit | **REMOVE** | description: add "A view from a natural gas combined cycle power plant: [author per Commons page], CC BY-SA 4.0, via Wikimedia Commons" (author still to confirm) |
| K2 | P7 | 25.6–27.9 | 39:36.8–39:39.2 | "NASA ER-2 high-altitude aircraft on the apron, NASA Armstrong, Palmdale (AFRC2023-13906, public domain)" | S1 | agency | **KEEP (trim)** | → "NASA". Description: add AFRC2023-13906 |
| K3 | P7 | 35.7–45.8 | 39:46.9–39:57.1 | "The Stasi Records Archive, Berlin-Lichtenberg: the files of East Germany's secret police (Maximilian Schönherr, Wikimedia Commons, CC BY-SA 4.0; a view from his 360° photograph)" | S1 (y 180) | photo credit | **REMOVE** | the short context label "Stasi archive, Berlin" (x 110, y 136) stays. Schönherr already in the description |
| K4 | P7 | 67.9–72.1 | 40:19.2–40:23.3 | "A WAPA lineman restoring power lines in Puerto Rico after Hurricane Maria, 2017 (US Department of Energy, public domain)" | S1 | agency | **KEEP (trim)** | → "US Department of Energy". Description: add the DOE credit |
| K5 | P7 | 86.3–96.8 | 40:37.6–40:48.1 | "California SB 53 (2025) protects frontier-lab employees … · 'A Right to Warn …', open letter …, June 2024" | S1 | source | **KEEP** | restyle only |
| K6 | P7 | 96.8–116.5 | 40:48.1–41:07.8 | "Tessler et al., 'AI can help humans find common ground …', Science (2024): … 56% … · statement text and approvals illustrative" | S1 | paper | **KEEP** | restyle only |
| K7 | P7 | 124.5–137.0 | 41:15.8–41:28.2 | "Glottolog 5.4 (Hammarström … 2026; CC BY 4.0): 6,712 living spoken languages … · endangered: about 44 % (Ethnologue, SIL International) …" | S1 (y 214) | data | **KEEP** | restyle only |
| K8 | P7 | 137.2–141.3 | 41:28.4–41:32.6 | "A sperm whale, with its own sound: its clicks (David Trescot, Wikimedia Commons, CC BY-SA 3.0) · decoding: Project CETI (Sharma et al. 2024)" | S1 | footage credit + paper | **REMOVE credit / KEEP source** | → "decoding: Project CETI (Sharma et al. 2024)" (Trescot already in the description) |
| K9 | P7 | 141.3–147.1 | 41:32.6–41:38.3 | "A sperm whale and her calf, Dominica · coda type: Gero et al. 2016" | S1 | footage descriptor + paper | **REMOVE credit / KEEP source** | → "coda type: Gero et al. 2016" (supplied clip already in the description) |
| K10 | P7 | 147.3–148.8 | 41:38.6–41:40.1 | "The far side of the Moon crossing the Earth, NASA/NOAA DSCOVR EPIC, 16 July 2015 (public domain)" (on screen ~1.6 s) | S1 | agency | **KEEP (trim)** | → "NASA / NOAA DSCOVR". Description: add EPIC 16 Jul 2015 |
| K11 | P7 | 149.0–155.4 | 41:40.2–41:46.7 | "Concept animation: NASA/JPL-Caltech · Lunar Crater Radio Telescope (LCRT), a NASA Innovative Advanced Concepts study; not yet built" | S1 | agency (concept art) | **KEEP (trim)** | → "Concept animation: NASA/JPL-Caltech · not yet built" (the "concept" disclosure must stay) |
| K12 | P7 | 155.6–158.7 | 41:46.8–41:49.9 | "Canadarm2 and Dextre, the station's robot arm and hand, above Cambodia at night, NASA ISS (iss073e0695937, 2025, public domain)" | S1 | agency | **KEEP (trim)** | → "NASA / ISS". Description: add iss073e0695937 |
| K13 | P7 | 158.9–163.3 | 41:50.2–41:54.6 | "JWST transmission spectrum of the exoplanet WASP-39b: water and carbon dioxide (NASA/ESA/CSA, STScI; Espinoza et al., Nature 2024; NASA SVS 14947)" | S1 | agency + paper | **KEEP (trim)** | → "NASA/ESA/CSA, STScI · Espinoza et al., Nature 2024". Description: add SVS 14947 |
| K14 | P7 | 163.3–175.1 | 41:54.6–42:06.3 | "Solar gravitational lens: light passing the Sun is bent by 4GM/c²b … (Turyshev & Toth, NASA NIAC) · Voyager 1: NASA/JPL" | S1 | paper + agency | **KEEP** | restyle only |
| K15 | P7 | 175.1–183.2 | 42:06.3–42:14.4 | "Simulation, illustrative (after Turyshev & Toth 2020, NASA NIAC solar-gravitational-lens studies …) · the planet is an illustration …" | S1 | paper | **KEEP** | restyle only |
| K16 | P7 | 183.2–196.5 | 42:14.4–42:27.8 | "Planets: JPL orbital elements · probes … (NASA, ESA); Interstellar Probe: JHU APL study; … Turyshev et al. 2020 …" | S1 | data | **KEEP** | restyle only |
| K17 | P7 | 203.8–207.6 | 42:35.1–42:38.8 | "NOAA GML Mauna Loa annual means, 1959–2025 · dashed: this film's simulation …" | S1 (y 190) | agency data | **KEEP** | restyle only |
| K18 | P7 | 214.6–222.7 | 42:45.8–42:53.9 | "NASA Blue Marble and Black Marble (city lights) · the dawn line computed for December" | S1 | agency | **KEEP** | restyle only |
| K19 | P7 | 234.1–238.6 | 43:05.3–43:09.8 | "Members of the European Parliament voting, Strasbourg, September 2024 (European Parliament, Wikimedia Commons, CC BY 2.0)" (also under the reversed burst) | S1 | photo credit | **REMOVE** | description: add "European Parliament plenary vote, Strasbourg, Sept 2024: © European Union 2024, Source: EP, CC BY 2.0, via Wikimedia Commons" |

## Lines in the credit slot that are not credits (for the same pass)

| # | Section | Local (s) | Film | On screen now | Call |
|---|---|---|---|---|---|
| N1 | P4 | 44.1–48.0 | 25:37.8 | "generated still · campuses like xAI's Colossus (Memphis) and Stargate (Abilene, Texas)" (S7, 22 px) | **Fix:** drop "generated still ·" and route `Context` through `onScreen()`. Breaks the 11 Dec rule; frame-checked. |
| N2 | P3A | 105.5–115.8 | 18:19.2 | "not a forecast of these exact materials". This is what is left after the "Generated still …" half is filtered. | Remove or reword. On its own it reads as an orphan. |
| N3 | P4 | 236.9–240.7 | 28:50.6 | "the National Ignition Facility, Livermore, California" (Context, supplied F13) | Context label, not a credit. Leave as it is. |
| N4 | P4 | 270.0–278.3 | 29:23.7 | "ITER, Saint-Paul-lès-Durance, France: a vacuum-vessel sector lowered into the tokamak pit · time-lapse" (Source, supplied F11) | Picture label in the credit slot. Keep it as context in the `Context` style, or cut it. Geoff's call. |
| N5 | P6 | 186.1–189.8 | 37:56.7 | "Direct air capture: collector rows like those at Hellisheiði, Iceland" (Midjourney still) | Label, not a credit. Unchanged. |
| N6 | P6 | 254.9–260.5 | 39:05.6 | "A depiction of this film's future: a basalt quarry, grinding mill and rail loop at the scale of mining" | Disclosure for a generated clip. Keep it. |
| N7 | many | | | Simulation and "illustrative" footnotes drawn by the same components. Examples: Section C Actuator and Fleet (e), (f), which sit in the S4 grey box; P2A Takeoff and Threads; P2B P2-040 ruler; P4 Times and Fits; P5 Capacity; P7 Failures, Zones, Leverage, Inform, Ballot and GapCloses. | Not credits. Under Option A below they move with the credits. Under Option B they stay, but the two Section C S4 boxes still lose their grey. |
| N8 | none | | | Blank or dead credit strings that render nothing today. P7 Units, Market, School, Baby and Meal (the whole caption is a Pixabay credit, so the filter empties it). P3B elderly "Pixabay video 6096". P5 AlmeriaFuture "(generated still)". The P6 Forest `credit` prop (unused). Unmounted components that carry captions: p7 Elder and Ring; p6 Coast, Spread, DacDrawn, Ruler2290 and Grind; p2a Crowd, SwarmSea, ApprovalLog and RacingGrid; p2b PactGlobe; p3b Retina, HeartStroke and Body; sectionB Corridor, Labs, Ruler, PremiseV09/V11 and Hall A/C; sectionC RobotsToday. | Delete the dead strings in the same pass. No visual change. |

## The shared change (restyle every kept credit at once)

**1. One credit component.** Create `motion/src/lib/Credit.tsx`, with its values as a `credit` token in `theme/tokens.json` and `lib/theme.ts`:
- **Place:** bottom-left, `left: 64, bottom: 40`. The baseline sits at about y 1040 on 1080.
- **Width:** `maxWidth: 760`, so the line ends by about x 830. It stays clear of the YouTube timestamp and controls in the bottom right, and left of a short centred caption.
- **One line:** `whiteSpace: nowrap`, ellipsis.
- **Type:** small mono, IBM Plex Mono (F_MACHINE), 15 px, `letterSpacing: 0.02em`, colour `#E9E3D9`. The small-caps alternative is Inter Tight 14 px, `fontVariantCaps: all-small-caps`, `letterSpacing: 0.06em`.
- **Opacity:** 0.6. It fades in over 0.4 s from the cut and needs no recede (optionally recede to 0.45 after 4.5 s, as E1 does now).
- **Legibility:** no background, padding or border. Soft shadow: `0 1px 2px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.45)`.
- **Filter:** the text always goes through `onScreen()`.

YouTube draws its captions above the control bar, over this line when a long caption runs left. At 60 % the credit reads as background there.

**2. Point every credit at it.**

| File | Change |
|---|---|
| `sectionB/kit.tsx` | `Caption`: drop the `under` grey box (rgba 0.72). Credit uses go to `<Credit>`. Used by Sections B and C. |
| `p2a/kit.tsx`, `p2b/kit.tsx` | `Caption`: delete the `shade` box branch (rgba 0.55) and add a credit mode that goes to `<Credit>`. |
| `p2b/Footage.tsx` | Drop the top `shade` gradient that exists only for these captions. |
| `p3a/Science.tsx` | Local `Source` goes to `<Credit>` for picture lines. |
| `p3a/Intro.tsx` | Delete the inline Observatory div (F1). |
| `p3b/kit.tsx` | `Source` goes to `<Credit>`, including `p3b/Charts.tsx` `Src`. |
| `p3b/Firsts.tsx` | Inline credit line keeps only "dates: expert forecasts …". |
| `p4/kit.tsx` | `Source` goes to `<Credit>`. `Context` runs through `onScreen()` (N1). |
| `p5/kit.tsx` | `Caption` goes to `<Credit>`, including `p5/Charts.tsx` `Src`. |
| `p6/kit.tsx`, `p7/kit.tsx` | `Caption` goes to `<Credit>`. |
| `sectionA/PaperPages.tsx`, `sectionA/GoodCard.tsx` | Remove the grey chips (rgba 0.78). A3 and A5 go to `<Credit>`; A7 is cut. |
| `sectionA/voxelKit.tsx` | `Source` goes to `<Credit>`. |
| `sectionC/ArmLine.tsx` | `Cap` goes to `<Credit>`. |

**3. Text edits.** Use the "Note" column of the table: the new text for each REMOVE, split and trim row. Change the `CHIP.credit` string in `p2b/media.ts`.

**4. Safety net in `credits.ts`.** Have `onScreen()` also drop any " · " segment that matches `Wikimedia Commons|\bphoto:|Flickr`, so licence credits cannot come back. Do not filter on "CC BY" alone: data sources carry it (Epoch AI, Glottolog, Materials Project, WRI, Global Solar Atlas).

**5. Decision for Geoff: where the data and paper sources go.**
- **Option A:** every kept line moves bottom-left. Chart footers (S6) and the long multi-line sources (A2, A4, A6, C5, G10, H12, J3, K7 …) run 2-3 lines and 150+ characters. That does not fit one small line in the corner, so they would need cutting to a short source ("IFR World Robotics 2026") with the method notes dropped.
- **Option B (recommended):** picture credits (photo, footage, agency) move bottom-left in `<Credit>`. Data and paper source lines stay where they are (chart footer under the title, or top-right) but get the same treatment: no grey box, 15-16 px, about 60 % opacity, soft shadow. The S2, S4 and S5 boxes go everywhere.

Either way the grey backgrounds are gone. Under Option B the bottom-left corner holds about 30 short lines: the 28 agency credits trimmed to the agency name, plus the plain "Earth: NASA Blue Marble" lines (E20, K18).

## Re-render list

Every section with a credit change needs a new render, then a new FILM assembly from a new manifest:

| Section | Why |
|---|---|
| **SECTION-A** | A3, A5 and A7 paper chips (grey boxes); A1 source restyle |
| **SECTION-B** | B2 grey box (Hall); B3 restyle |
| **SECTION-C** | C4 grey box (Fleet); C1 trim; C1-C5 restyle |
| **P2A** | D13 and D14 grey boxes and trims; source restyle |
| **P2B** | 8 grey-box captions (E2, E3, E11-E14, E17, E18): 3 removals, 4 splits, 2 trims; plus the E4 and E10 boxes |
| **P3A** | F1 (Pixabay breach), F2 and F4 removals, F7 and F8 trims |
| **P3B** | 9 removals, 4 splits, 4 trims; the Source restyle |
| **P4** | N1 (generated-still breach), H14 trim, `Source` and `Context` restyle |
| **P5** | I11 removal; 8 NASA trims; Caption restyle |
| **P6** | J9 and J13 NASA trims; Caption restyle |
| **P7** | K1, K3 and K19 removals; K8 and K9 splits; 6 agency trims |

OPENING and COIN-END need no re-render. If Geoff takes Option B and only wants the boxes and removals now, the list is the same: every section above has at least one boxed, removed or trimmed line.

## Lines to add to docs/description_credits.md (credits leaving the screen or being trimmed)

Already there, so nothing to add: Pixabay 29342, 76395, 76396, 83596, photo 2560454, 49816, 94427, 143379, 17799, 67364; Ed Uthman; BodyParts3D; National Eye Institute; Schönherr (Stasi archive); Trescot and the Dominica whale; the Debug/F09 supplied footage; the P5 and P6 NASA items; LRO; Michoud; Jebel Ali; ISS008; Landsat; Artemis; RASSOR.

To add (sources from `assets/broll/CREDITS.txt` and `docs/sources_P*.md`):
- P2B: "US Department of Commerce, Herbert C. Hoover Building, Washington: Tony Webster, CC BY 2.0, via Wikimedia Commons"
- P2B: "Frontier supercomputer: Oak Ridge National Laboratory, CC BY 2.0, via Wikimedia Commons"
- P2B: "California State Capitol, Sacramento: Andre m, CC BY-SA 3.0, via Wikimedia Commons"
- P2B: "Downtown Juneau, Alaska from the Goldbelt Tram: Cullen328, CC BY-SA 4.0, via Wikimedia Commons"
- P2B: "NVIDIA H100: 极客湾 Geekerwan, CC BY 3.0, via Wikimedia Commons"
- P2B (trimmed on screen): "The Pentagon, 15 May 2023: DoD photo, US Air Force Staff Sgt. John Wright"; "Missile launch control centre, Minot AFB, 2 Nov 2012: DoD photo, Erin A. Kirk-Cuomo, public domain"
- P2A (trimmed): "Perdix swarm demonstration, China Lake, 25 Oct 2016: US DoD (DVIDS 103983712), public domain"; "NASA AV-6 Global Hawk: NASA (ARC-20130816-AAV3521), public domain"
- P3A: "Dilution refrigerator: UCL London Centre for Nanotechnology, CC BY 2.0"; "Willett et al. 2023, Nature, Supplementary Video 1, CC BY 4.0"; "Lorach et al. 2023, Nature, Supplementary Video, CC BY 4.0"
- P3B: "Red blood cell infected with malaria parasites, SEM: NIAID, public domain"; "Mycobacterium tuberculosis, SEM: CDC PHIL / Janice Carr, public domain"; "Vaccination in Odisha, India: DFID, CC BY-SA 2.0, via Wikimedia Commons"; "Human liver tissue, H&E: Mikael Häggström, CC0, via Wikimedia Commons"; "Human pancreatic islet: Afferent, CC BY-SA 3.0, via Wikimedia Commons"; "HIV on an H9 T cell: NIH, public domain"; "Cancer cells: Dr. Cecil Fox, National Cancer Institute, public domain"
- P7: "A view from a natural gas combined cycle power plant: [author per the Commons page, to confirm], CC BY-SA 4.0, via Wikimedia Commons"; "European Parliament plenary vote, Strasbourg, Sept 2024: © European Union 2024, Source: EP, CC BY 2.0, via Wikimedia Commons"; "NASA ER-2, NASA Armstrong (AFRC2023-13906), public domain"; "WAPA lineman, Puerto Rico 2017: US Department of Energy, public domain"; "Far side of the Moon crossing the Earth, 16 Jul 2015: NASA/NOAA DSCOVR EPIC, public domain"; "Canadarm2 and Dextre: NASA, iss073e0695937, public domain"; "WASP-39b spectrum: NASA/ESA/CSA, STScI, NASA SVS 14947"
- SECTION-A (if A7 is cut): "I. J. Good, 'Speculations Concerning the First Ultraintelligent Machine', Advances in Computers 6 (1965)"
