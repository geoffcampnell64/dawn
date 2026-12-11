# Director's notes: the standard every Part One shot must meet (from Geoff's reviews, Dec 2026)

## Truth and representation
- A shot shows exactly what the line says. People when the line is about people (a *person* on a factory line, not a robot); machines when it is about machines.
- Show who really does the work, by the numbers (thinking work = teachers, clerks, nurses, small-business managers; not programmers in glass towers).
- Charts must be accurate and never deceptive in form: sourced data, honest denominators, linear axes (zoom out instead of log scales), no implied claims the data does not support (e.g. a 100% bar that implies people did less). Every chart states its source on screen. Estimates are labelled as estimates; illustrative models as illustrative.
- Never invent facts. If a number cannot be sourced, say so and design around it.

## Sourcing
- Real footage first: Pixabay (AI-tagged clips filtered; uploads after realistic AI video exist need extra scrutiny), Wikimedia Commons, NASA, DVIDS, other public-domain archives. Check tags for "ai generated", 3D, render.
- Generated images are fine for objects, machines and places without people; avoid generated people. Generated stills are built from real reference photos of the real thing, grounded and grand, never gloomy or dystopian (industrial realism; e.g. real data-centre campuses in golden-hour light, real halls bright and clean, no fog indoors).
- Every generation goes to Geoff first with its narration, timing and cost; stills before any video; video only on his yes.

## Look
- The look bible (docs/03_look_bible_v0.md) and the reference sheets (refs/sheets/): deep blacks, one hard light source, composed frames, slow camera, people small inside real operations. True black points (no grey blacks). No black-and-white footage.
- Strict rubric for B-roll (docs/broll_rubric.md): hard rejects (CG, cliches, flat light, wobble, <1080p, generic for its line), then 11/14 minimum, judged from 4-frame strips.
- Colour rule: human work = ember; machine work = the minds' inks. Materials must be distinct at a glance (physical vs thinking vs machine).
- Networks use the agreed MINDS style (abstract/Minds.tsx, abstract/Neural.tsx): organic minds in the seven stark inks on black, hairline links forming and breaking, bold relay paths, no glow. The sphere (NetSphere) was only for the burst's circle.
- **Every network or node graphic is alive all the time**: nodes drift and wiggle, links form and break, relays snap along, even when no value is changing.

## Pacing and structure
- A sequence that develops an idea is **one continuous shot** and never goes backwards (e.g. the cubes: 1800 → 1900 → today → the split → machines arrive). Don't cut away and return to an unchanged image.
- Charts build gradually as the narrator speaks: points arrive, lines draw, steps land on their words, and **every payoff is held long enough to read** (add a beat of picture after the line if needed).
- No black gaps between shots; something meaningful is on screen from the first frame of each shot.
- Paper beats: real pages, a standard fluorescent highlighter (yellow), the highlighted line fully in frame (no cropping), no blur tricks; show the line that supports the narration.

## Script
- Script changes follow the writing guide (sentences ≤35 words, ≤2 numbers a sentence, each number said once, no aphorisms or "not X but Y", end on fact). Re-record only approved lines. Present changes before applying them, with narration and timings.

## Patterns in Geoff's edits so far (use these to predict his notes on shots not yet built)
Original plan (shots/film_shots.csv, docs/11_shot_breakdown.md) vs what he changed in Part One:
1. **Generated people → real footage or cut.** Generated scenes of people (quay worker, palletising, the welder that turned out to be AI) were all replaced by real footage. Generated *objects and machines* survived (wafer, data-centre campus, hall).
2. **Stand-ins → literal subjects.** A blackboard standing for "people go to work", a robot for "factories", programmers for "thinking work": all rejected. The picture must be the thing said, represented by who really does it (teachers, line workers).
3. **Mood → truth.** Gloomy, foggy, dystopian versions (the dark data hall) were rejected for industrial realism based on real reference photos, in good light, at grand scale ("twice the size", "even bigger").
4. **Stills feel dead.** A push on a still (the blackboard) is not enough; it needs real motion (video, or living code). Every network/node graphic moves on its own, always.
5. **Charts are judged hardest.** Rejected for: implying something false (fixed 100% bar), appearing fully formed, payoffs too short, black gaps, cropped text, wrong highlighter colour. He wants build-up, a held payoff, honest form, sourced numbers.
6. **No backwards, no cut-and-return.** A developing idea is one continuous shot (the cubes); the order of what is shown follows time and the argument.
7. **Show, don't tell.** He cut the spoken "coin" where the picture can carry it; script edits are minimal and follow the writing guide.
8. **Liked and kept:** the paper beats with real pages; the Minds network style; the SimGrid dot grid; real NASA/Commons footage with hard practical light; the heat-vision Earth for Part cards on black space; the burst; the coin.
9. **Process:** every decision shown with its narration and timing; real first; small paid steps with his yes; reality briefs before technology stills.
10. **Data:** he expects the numbers checked against real sources and discrepancies flagged (METR 7 vs 3.5 months; ILO 24.7%).

## Paper beats are rare (Geoff, 10 Dec)
Minimise papers and web pages on screen. Use one only where the claim really matters and is contested or surprising (e.g. METR's doubling, the Pact-defining events). Where the line is about a thing we can show (a desalination plant, greenhouses, a factory), show the thing; the source goes in a small caption or the description, not a page on screen.

## Notes from the review page (10 Dec, Geoff)
- Cube sequence: new cubes hide behind earlier ones (fix); obvious on-screen dates + a timeline figure; more (composed) motion; better texture/material quality matching the look bible and colour guide. History beat (1800/1900): weigh flow, viewer experience, information and composition with multiple agents.
- A13: show more than two data points so the trend reads.
- Maths (L65-L67): drop the blackboard entirely; a much more engaging code-rendered visual; iterate a couple of concepts.
- L43 "end of November": confirmed (papers released 30 Nov 2026). Keep.
- Thinking roles "teachers, nurses, office workers and managers": keep.
- DVIDS: skip.
- Brain implants: use the real CC BY Nature videos (hosts now allowed).
- Actuator C2: weak; rebuild in code as a real strain-wave actuator in motion (Geoff). Rhymes A-C: rebuild on new Part One shots (Geoff).
- Colour roles approved: heat = planet, steel = neutral (with ember = people, inks = machines).
- Part Three burst: cut.
- Music/SFX: wait for picture lock.
- Part cards: the fade IN is liked; the exit must not hard-cut. Options being designed (docs/card_out_options.md).
- (10 Dec, chat) Singularity loop A17-A19: no cuts/zoom jumps inside the growth; smooth, explosive, vivid: "the atom of the idea of the whole thing".
- METR A11: bring back the live network texture filling the area under the curve, scaling with the axis.
- A15 researcher vs AI week: show OUTPUT: two clocks start equal, the AI's speeds up; its stack of work skyrockets; its network activity accelerates in lockstep.
- Section B premise: put the two rough dates on screen when said (AI researcher ~2027; superintelligence 2028-29); replace the flat ruler with a vivid, honest depiction of rapid change.
- (10 Dec, chat) Odds: the simulation's good vs bad vs neither runs must be depicted consistently with L1's coin flip and the coin conceit.
- Amodei is pronounced "Dario Ah-moh-day" (L23 re-recorded: vo/P1v2/L23.mp3).
- B6-B7: data centre -> wireframe -> superintelligent minds inside pushing on the walls, bursting; a country's population of minds; options + iterate.
- Cubes: fully rethink (camera stutter on the pull-back; overlapping wireframes look bad; textures from the reference sheets; a compact cube hides scale -> Powers of Ten). Final renders in Blender on Geoff's PC.
- People vs minds: people drawn as simplified figures or brains passing papers/messages, not node networks; a film-wide art style for people vs machines; 1-for-1 pairs, then learning and communication efficiency, then a zoom-out to a huge cohort of minds.
- Section C order: robots being built -> power plant -> steel hall. Robot counts: a spinning yellow industrial arm and a spinning humanoid floating over their unit boxes. Replace the weak humanoid with a modern humanoid on a production line (Geoff will source if needed). Replace the skyscraper with a real production/logistics bottleneck.
- (10 Dec, review 2) Picks: cubes = art card 4 VOXEL; maths = art card 6 TIMELINE RIVER; curve language = premise only; people figures = only some scenes; clips = placeholders for now; allow extra hosts. Notes: cold open quote line bolds before the rest falls away, Earth eases into a constant slow spin, coin held a few frames longer (still moving), yellow highlighter; METR top-left task-length counter accelerating; climb: minds fill the area under the curve at the plateau; hall: minds INSIDE each rack's wireframe, many more, grander scale, a fibre bundle carrying accelerating pulses for output; crowd: people left / minds right, zoom-out shows the cohort, no repetitive "= 1 hour" labels; Section C: keep first shot; steel hall on "slower clock", yellow robots on "factories that make them", power plant on "the power"; real 3D models rendered once in Blender, articulating slightly; P6 opening globe too fast and pixelated: slow orbit; premise: still not cohesive with the singularity; web must not lag.
- (10 Dec) Outcomes: benevolent takeover = badly wrong; caught warning shots don't count; great-power war without nukes = badly wrong; moratorium/backlash = not bad; misuse thresholds to be mapped; coin flip stays; grid kept simple. Plan: export the full wargame model + all runs from the wargame Claude (docs/wargame_export_request.md), then do our own final run as the single source for every outcome number. Odds visuals paused until then.
- (10 Dec) Q9: racing arm in Part One, flips to the Pact in Part Two (confirm after the wargame rerun). L135: wait for the run's failure timing, then write the line the data supports and re-record once.
- (10 Dec) Wargame v5: 10,000 runs per arm (L21 '4,000' must be re-recorded as 'ten thousand' once v5 numbers are final).

## 10 Dec, wargame v5 answers
- Build-out: the old 75th-percentile ("fast") path is really the median. Recalibrate v5 so that path is the median; drop the "fast" label.
- Headline moves >2 pts: mostly adopt the new number, but every change goes to Geoff first.
- Misuse threshold and robots/solar: options sent to Geoff, awaiting pick. v5 logs magnitudes so the threshold is a post-processing choice.
- Wants voice typing in the next review artifact.
- L65: Geoff wants the 76,000-line rewrite (5 days later) in as a "we will conquer this" beat. Proposal sent 10 Dec; pending yes. All rewrites follow the writing guide.
- L65 approved 10 Dec: names Lean + adds the 76,000-line rewrite. Applied to script v11 and parts. Re-record batch (after v5): L65 + v5-driven lines (L21 etc.), list goes to Geoff first.
- 10 Dec access: Pexels is closed to new signups; never ask Geoff for a Pexels key. No DVIDS. No music until visuals are done. Hosts added: NIST, Poly Haven, Sketchfab (token optional, Geoff may add later).
- 10 Dec: Geoff approved my four v5 recommendations (judge to 2040; keep build recentring; "in 2028"/"about two hundred cubes"; keep dividend weight + disclose). Re-record waits: he hears every changed line with context first (docs/rerecord_v5_lines.md).
- 10 Dec picks (artifact "Dawn: four picks"): Amodei = take A; premise = option A (timeline, then the fan); hall = wants full renders of A and C to compare; cut the unspoken "bn people" labels.
- 10 Dec: Never just "gas" for power plants: use a technical term (natural gas power plants / gas turbines / baseload vs peaker as accurate). Applies to narration and on-screen labels.
- 10 Dec: P7 opening "machines no one controls" graphic: redesign via expert data-viz + realism thinking, depict the real scenario in house style. Wants visual novelty across the film: fewer cube-like repeats, new ways to depict things.
- 10 Dec decisions 2: L107 new wording (≈1 M/yr 2031; nearly 500 M/yr by 2038); gas = "natural gas power plants" (+ "burn natural gas in turbines beside it") in L93, L135 and labels; keep "a few voxels" at 2027.
- 10 Dec hall: option C, but the Earth goes to the SIDE (not hanging above) with a different aesthetic; on the pull-back keep seeing tiled data-centre halls continuing out across something large (toward but not quite the horizon); only the hall we pull out of has the missing 4-rack corner (cleared court); all other tiled halls are complete.
- 10 Dec: Geoff shared the Anthropic Institute RSI paper (WP 2026-04). Implications + proposals in docs/rsi_paper_implications.md (pending his calls).
- 10 Dec: Geoff approved the RSI-paper changes: L7 (doubles about every four months; more than two working days; soon weeks), L9 (In November 2026, METR reported…), L19 (+ Anthropic economists, better than even odds by end of 2028), L47 (+ freeze ≈3 months vs 3-month wait ≈8 months). Visuals: paper page Fig 1 at L9; tags on the bend at L19; two-bar chart at L47; METR chart "about every 4 months".
- 10 Dec: P3 intro (card → L65 first sentences) has dead screen time; River starts too early doing nothing. Fix: a beat per phrase, River starts on 'mathematics'.
- 10 Dec decisions 3: USE map (#1); USE threads (#2) but give them colour/flavour, maybe a bolder novel style; USE stadium (#3) with a REAL stadium photo, plus demos of a different art style for the simulated version, and keep the arm + humanoid renders; USE lineage (#4) but every new spoken idea must change the graphic (one idea, picture and words together); USE languages map one colour (#5); field (#6): think hard, multi-agent, real stone texture, real grinding, real logistics and scale of the operation; Mauna Loa (#7): dashed sim line must follow the curve smoothly (no dip), slight noise; chips (#8): blend all approaches, show what light looks like, and cut the repetition of "light" in L99 (synonyms: photonic, optical…); P7 open: wants motion test renders of A/B/C chunks; add the 2.5 s pause before L135; keep "racing labs".
- 10 Dec: Future-tech moments (cultured meat shown as real meat, big bioreactors, precision fermentation, molten-oxide steel, fusion, etc.) and ALL space clips must be vivid, photorealistic glimpses of the future, not bland stock. Survey + per-clip plans first (docs/future_clips_plan.md); no generation/render until Geoff approves.
- 10 Dec: L99 rewrite approved (laser pulses through glass; optically; photonics).
- 10 Dec: L75 malaria: keep the microscope shot; go much further on Debug (visceral push-back map of mosquito/malaria range, region by region) and an intuitive on-screen gene-drive explainer. Design first (docs/design_malaria.md).
- 10 Dec hall v3: field of halls recedes AWAY from camera (origin hall nearest), wide left/right; every hall shows live minds inside; the next model grows bigger step by step (gradual improvement, think hard how); replace the Earth with a simplified internet; drop the weak "skilled professional's job" caption; the idea = a data centre linked to the outside world where people send queries and it does work.
- 10 Dec process rule: never change, republish or act on an artifact while Geoff is working in it; new material goes on a NEW page; read his input only after he says he's done.
- 10 Dec: NO image/video generation for future-tech/space clips yet. First: reference packs from white papers/official studies/diagrams + inspo shots + full prompt breakdowns (docs/future_refs_earth.md, docs/future_refs_space.md), then Geoff approves.
- 10 Dec credits rule: no Pixabay credits on screen (motion/src/credits.ts onScreen() drops any caption segment mentioning Pixabay); they go in the video description (docs/description_credits.md). NASA/agency and data sources stay on screen.
- 11 Dec decisions: rock weathering = design B "Follow the boulder", 100 µm, L133 → "comparable in size to", lime-spreading footage with NO note, future-operation still decided after refs. Malaria: screwworm is only the model for what it could look like; SHOW a simulated malaria-mosquito push-back map (dashed, simulated); 8 = real school footage; 9 = overlay + generation counter + Fresno −95%; 10 = 3-step gene-drive build. Future clips: 11 = raw cut then sizzle (plan only); NO emails ever; no generated people; 14 = caption fix now; 15 = GENERATED future aerosol aircraft (research white papers + Neal Stephenson's Termination Shock); 16 = refs → prompts → iterate together. All generated images go on ONE separate list to iterate before any generation. Geoff will hunt footage manually in one block: give him a very specific list. No more wargame round docs: work from what we have; extra simulation runs are fine.
- 11 Dec: footage shopping list for Geoff: docs/footage_shopping_list.md (F01–F22 + 37 Commons files). US–China verification papers (SAIF, 24 Nov 2026) read; implications for L51/L53/L55 pending.
- 11 Dec: Geoff supplied F04 basalt thin section (real), F11 ITER assembly (real), F12 tokamak plasma (CGI visualisation, label it), F17 container-ship construction (real), F18 brewery fermentation tanks (real). Stored in assets/broll/incoming_geoff_11dec/ (gitignored). Licences/sources to confirm with Geoff.
- 11 Dec batch 2: F09a–c mosquito factory (real), F02 + F02b enhanced-rock-weathering footage (quarry, crushed rock, dust; real), F13 NIF target bay (real). Routed to P3B, P6, P4 agents. Sources/licences TBC with Geoff.
- 11 Dec: supplied clips are fair use (Geoff). Clip trimming rule: only cut stray partial shots at the edges; multi-shot sequences are intentional; think about what each clip is trying to show. F12 plasma is real (not an animation).
- 11 Dec stadium: Geoff likes the miniature for the humanoids but it must be restyled into the film's family; robot arms need their own, bigger scale idea. Demos v2 in progress.
- 11 Dec: P7 opening options A/B/C all rejected (not intuitive). Redesign v2: reuse the film's learned run-thread language (Part One/Two): bad runs snap in a burst in the takeoff band, the rest fray slowly over years.
- credits.ts also hides 'supplied footage' captions on screen (11 Dec).
- 11 Dec SAI: Geoff supplied Duffey et al. 2025 (Earth's Future, CC BY): existing large jets at ~13 km near 60°N/S can do SAI (35% efficiency of 20 km subtropical, 3× material, lower barrier → more actors, earlier, unilateral risk) + real 787 contrail footage (middle best). Use the real contrail footage for L129 instead of a generated lofter.
- 11 Dec: hall v3 APPROVED. Verification: V1A (L51 sensors sentence), V2A (L53 prove-a-test sentence), V3B (L55 Sept 2026 AI incident channel only), V4A (CTBT monitoring-station map visual at L51), V5 plain words, V6 leave. L119 → "robots and ground-based lasers clear away…" (re-record). Footage: no cement plant, no potline, rail laying not sent.
- 11 Dec: malaria school clip confirmed real footage by Geoff. Cement plant + potline footage not found → generated-image list.
- 11 Dec: cold open v10: quote text changes size (weight animation widens line / camera scale). Rule: on-screen text stays a constant size and position; emphasis without reflow.
- 11 Dec robots: H2 chosen for humanoids; Geoff wants full renders of A1 (stadium field) and A2 (endless factory line) to compare.
- 11 Dec: P7 opening = T1 (threads snap/fray, broken ends fall into one bar per year).
- 11 Dec rule: never 'this month/last month/this year' in narration: always dates (viewers watch later). L19, L47, L145-ish changed.
- 11 Dec Timeline River: clunky; first-time viewer confused; must carry useful info; solved = obvious check mark; the 12,000–35,000 researcher-years bar is dull → vivid depiction. Rebuild in progress (P3A v06).
