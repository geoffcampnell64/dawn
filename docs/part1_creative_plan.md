# Part One creative plan (v1, for Geoff's sign-off)

Answers your notes on preview v04. Timings below are real film times from the v05 edit (word-timed VO).

## 0. Rules that come out of your notes
- **Motion in every shot.** Stills always get the 2.5D rig (depth parallax, slow push or drift, air). Charts and cards always drift or push. Nothing sits locked.
- **Little dead air.** 0.4 s between paragraphs. Silence only where we mean it: before the title (1.3 s) and before the Part card (0.7 s).
- **Cuts land on the words.** Word timings come from a local Whisper pass (free), not from guessing by text position. This was the cause of the desync.

## 1. The opening minute
| Time | Words | Picture |
|---|---|---|
| 0–7 s | (none) | Wells over the Earth's limb at first light (rendered v02). The full passage, then only "All this world is heavy with the promise of greater things" stays. |
| 7–9 s | (none) | Burst: about 10 circles from later in the film, 5 frames each, on percussive hits. |
| 9.0 s | "Within about two years, machines will likely be doing…" | Night Earth from orbit (rendered v02), drifting. |
| 11.8 s | "…more of the world's thinking work…" | **THE CHANGEOVER: THINKING** (new, see 2). |
| 15.9 s | "A decade or so after that… physical work as well." | **THE CHANGEOVER: PHYSICAL** (new, matched to the thinking shot). |
| 20.4 s | "Several of the researchers…" | **The coin is already flipping** from the start of this sentence, not after "coin flip". No pause. |
| 26.7 s | "This film is about the version that goes well…" | The coin slows to near-stillness, edge-on, sun on the rim. |
| 31.1 s | "In an ordinary week…" | **How people work today**, 5 quick shots (see 3). |

## 2. Thinking work and physical work: show the changeover, together
The old P1-003 (the network forming in the void) shows a mind, not *work*. It moves later, to "hire as many copies as your chips can run", where it belongs.

**Recommendation: a matched pair. Same light, same camera height, person left and machine right.** It is shot in the look of the I-series photos: real places, warm low sun, true scale, hi-vis.
- **Thinking (P1-003, about 4 s).** A port control room at dawn, glass wall onto the cranes. One operator at the desk, warm-lit, mid-task. On the screens and as a faint reflection in the glass, our network (ROS look, cool) is doing the same task alongside them: routes being re-planned, the ship schedule re-sorting itself. Human warm, machine cool, the same job.
  *Route:* a generated still (control room, screens dark), then 2.5D, then the network composited into the screens and the glass in code. The network is our MINDS render, so it is the same mind we meet later.
- **Physical (P1-003a, about 4.5 s).** The same framing on the quay below. A worker in orange and a robot arm (or a humanoid) handle the same load from either side, in the same low sun. Neither replaces the other in the frame. They are working together.
  *Route:* a generated still, then 2.5D, with dust in the light added in code. If you want it moving, this is the one place worth a 5 s HappyWan clip.
- The match cut between the two carries the line's logic: first thinking, then physical, the same world changing over.

Alternatives considered: a split-screen diptych of the same task (clean, but it reads as a comparison, not a handover), and fully abstract (rejected: you said it doesn't depict work).

## 3. "In an ordinary week": how people work today
This replaces one long shot with 5 shots of about 2.5–3 s, all in the I-series look, all with 2.5D motion. They cover the range the script names later:
1. A crane operator's cab over containers at dawn (I7).
2. A nurse at a ward station, night shift ending.
3. A field and a combine at first light (moves here from P1-009a).
4. An open-plan office or trading floor, early, a few people in.
5. A kitchen line at full service.

Then on "Roughly six in ten adults have a job" comes the working-week arithmetic chart. On "eight trillion hours", the person moment (P1-006, worker at the hull) is shortened to about 5 s.
*Route:* free photos where we can get them; otherwise fal stills at about $0.03–0.05 each, about 6 images including the two changeover plates.

## 4. Papers and organisations
**Recommendation: the paper, then our chart.** For every cited source there is a 2–3 s source beat:
- Printed pages on a dark table under one raking light. The stack slides sideways slowly, with a slight motion smear so you see it is many pages (DOG10/DOG13 editorial look).
- The organisation's wordmark sits small on the cover. The key figure is **cut out as a clean rectangle**, lifts off the page with a soft shadow, and slides toward camera.
- The cut-out then dissolves into our own chart of the same data. Both of your ideas work this way: the paper look for the evidence, and our look for the argument.
- The paper's figure is redrawn by us in a plain paper style (white, black hairlines, a serif caption) from the same data. This avoids copying their artwork and keeps it sharp at 4K.

| Shot | Source |
|---|---|
| P1-010 | METR, *Measuring AI Ability to Complete Long Tasks* |
| P1-012 | METR's assessment of the Anthropic model |
| P1-022 | AI Futures Project, *AI 2027* |
| P1-032a | IFR, *World Robotics* |
| P1-040 | the researcher surveys behind the 10–25% |

**Logos:** I need the wordmark files from you (or permission to fetch them from each organisation's site).

## 5. Charts inside the data centre: a node style
For the stretch where we are "inside" the machines (P1-012 to P1-017, P1-026, P1-029b), the charts are built from the network itself:
- A bar is a column of nodes. Its height is the value, and links run between neighbours.
- A line is a path of hops from node to node.
- Gridlines are faint orbit arcs, as in the ROS spheres.
- Colour is the same ramps we have, applied to node glow. Cool machine nodes get the ember hot edge where values are high, with a faint heat haze from our field underneath.

That is the middle ground: our gradients, the network's structure. I'll prototype P1-012 and P1-013 in it so you can compare them against the current versions.

## 6. The simulation (P1-023, P1-024)
| Option | What you see |
|---|---|
| **A. Dot grid that drifts apart (recommended)** | 4,000 runs as a 64×63 grid of dots (DOG12). All the same tone at "today". As the years tick, each dot takes its run's state, so the grid breaks into a heat pattern. Then it **sorts itself by outcome** into bands, and the typical good run's dot is ringed. |
| B. The fan (current) | 4,000 lines fanning out from today (DOG1/DOG2). Clear, but it looks like every forecast chart. |
| C. Grid into fan | Option A, then each dot launches its trace, so the grid becomes the fan. It is the most information, and the busiest. |
| D. Many Earths | 4,000 tiny discs ripening at different speeds (the surface idea). Beautiful but hard to read. |

Recommended: A for P1-023. For P1-024 the sorted grid's ringed dot unfolds into the typical run's line, which carries straight into the crossover chart.

## 7. The title
"The Dawn of the Superintelligence Era" now has 1.3 s of silence before it and a beat after. To make the voice hit it like a title, re-record that one line with a slower, weightier read. That is one ElevenLabs generation, about 40 credits.

## Cost of the above
About 6–8 fal stills (about $0.40 total), possibly one HappyWan clip (about $0.40–1.00), and one ElevenLabs line. Everything else is code.
