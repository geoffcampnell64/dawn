# Part One, Section A: shot by shot (L3–L13, ~2:23, straight after the Part One card)

Rules for this section (Geoff, 9 Dec):
- Real B-roll first.
- Generate only things without people: machines, chips, parts.
- No generated video.
- Every image or generation goes to Geoff before it's made.
- Human work is ember; machine work is the A2b inks.
- Paper beats look like the opening's survey beat: a printed page on the table, pushed in, with an ember highlighter.

Times are seconds into each line, from the word timings. Source key:
- **B-ROLL:** real stock footage (needs a stock-footage API; see the end).
- **CODE:** made here in Remotion, free.
- **PAPER:** a code-built paper beat.
- **GEN:** a still with no people, first sent to Geoff for approval.

| # | Line, time | Words | Picture | Source |
|---|---|---|---|---|
| A01 | L3 0.0–4.6 | "In an ordinary week, about three and a half billion people go to work." | Dawn commute: a city crossing or station concourse from high up, crowds moving, slow push. | B-ROLL "commuters aerial morning" |
| A02 | L3 4.6–11.4 | "Roughly six in ten adults have a job… a little over forty hours a week." | Three 2.2 s cuts of hands at work: a surgeon's gloves, a welder's torch, a keyboard. Close-ups, faces not the subject. Ember grade. | B-ROLL |
| A03 | L3 11.4–15.5 | "…eight trillion hours, which is the paid work the world runs on." | A city at night from the air with lights coming on. "8,000,000,000,000 hours" counts up in Archivo (ember), then holds. | B-ROLL + CODE type |
| A04 | L5 0.0–8.1 | "A trillion hours is impossible to picture, so picture each trillion as a single cube." | **The field, Powers of Ten style:** top-down on a dark ground, one ember cube in a thin square frame. A side readout shows the scale ("1 trillion hours") in the film's mono. The camera rises. | CODE (three.js) |
| A05 | L5 8.1–16.5 | "…fills about eight of them. In 1800 one, in 1900 about one and a half…" | The camera keeps rising (×10 per step, like the original). A year counter runs 1800 → 1900 → 2026 and the cubes grow 1 → 1.5 → 8. | CODE |
| A06 | L5 16.5–18.0 | "…mostly because there are more of us." | A population readout ticks up beside the counter (1 bn → 8 bn). | CODE |
| A07 | L5 18.0–23.9 | "About a quarter of it is mainly thinking…" | Two of the eight cubes brighten to gold (thinking); six stay deep ember (physical). The labels come from the same readout. | CODE |
| A08 | L5 23.9–29.0 | "The rest is physical… fields and factories, kitchens and care homes." | Four quick real cuts (1.3 s each): a combine harvesting, a factory line, a restaurant kitchen pass, a care home. Each is matched to its word. | B-ROLL |
| A09 | L7 0.0–4.8 | "Machines will overtake people at thinking work first, and quickly." | Back to the field: a cool ink light sweeps across the two thinking cubes. | CODE |
| A10 | L7 4.8–13.7 | "The clearest evidence is a measurement. METR, a research group…" | Paper beat: METR's "Measuring AI Ability to Complete Long Tasks" (2025), page 1, title highlighted. | PAPER (arXiv PDF) |
| A11 | L7 13.7–23.5 | "…doubles about every three and a half months… minutes… hours… days." | The METR chart (P1-010/011) restyled in A2b inks. Linear axes that zoom out: minutes, then hours, then days, each zoom on its word. | CODE (restyle of the v01 chart) |
| A12 | L9 0.0–9.1 | "AI has also started to speed up its own development. When METR assessed Anthropic…" | Paper beat 2: METR's November 2026 assessment of Anthropic, with "about twice as fast" highlighted. | PAPER (need the report PDF) |
| A13 | L9 9.1–21.5 | "…twice as fast… Claude now leads about a quarter… up from almost none…" | P1-013 in mixed colours: share of research led by Claude (ink) vs people (ember) across 2026, 0 → 25%. | CODE |
| A14 | L11 0.0–7.0 | "AI research happens almost entirely on computers, in data centres full of chips…" | A real data-centre aisle with a slow dolly, then a macro of a chip. | B-ROLL; GEN still for the chip macro if no real one (no people) |
| A15 | L11 7.0–18.4 | "…ten times faster… never stops… roughly forty times a person's working week." | P1-015: a 40-hour week bar (ember) vs a 1,600-hour bar (ink) that keeps growing past the frame, so the axis zooms out. | CODE |
| A16 | L11 18.4–21.4 | "Now imagine you could hire as many copies as your chips can run." | The ink bar copies itself into rows, then a field of thousands, as the camera pulls back. | CODE |
| A17 | L13 0.0–11.9 | "Each generation then improves the next… a month… a couple of weeks." | The network sphere, one generation per node along a line, each arriving sooner. The labels "1 month", "2 weeks", "1 week" are set on the beats. | CODE (NetSphere / INKS) |
| A18 | L13 11.9–19.7 | "…its successor… People call a feedback loop like that a singularity." | The line closes into a ring (P1-017). The loop speeds up until it blurs. | CODE |
| A19 | L13 19.7–27.1 | "When it needs no new hardware… it runs until it reaches the limits of the chips." | The ring slams into a hard edge: the ring fills a chip outline (a die-shot pattern drawn in code) and stops growing. | CODE |
| A20 | L13 27.1–29.2 | "…held back by the physical world of chips and power plants." | Real: a cleanroom fab bay, then cooling towers steaming at dusk. Hold. | B-ROLL |

Totals:
- **Shot count:** 20 shots (6 B-roll, 2 paper beats, the rest code).
- **Generations:** possibly one (the chip macro), only if B-roll fails, and only after Geoff's OK.
- **Video generations:** none.

## The cube field (A04–A09, A19): Powers of Ten style
- **Camera:** straight down, rising at a constant ×10 per step.
- **Frame:** a thin square outline in the centre of the frame.
- **Readout:** a side readout with the scale and the year, in mono (IBM Plex Mono, as the Part card).
- **Ground:** dark, faintly gridded.
- **Cubes:** ember, lit from one side.

Built in three.js like the Earth (CPU, swangle), so it renders here.

## B-roll access (ranked)
| API | What it gives | Licence | Needs |
|---|---|---|---|
| Pexels API | The best general stock video, with HD and 4K files and search by keyword | Free to use, no attribution needed | A free API key; hosts api.pexels.com and videos.pexels.com |
| Pixabay API | A large video library, more industrial and science clips | Free to use | A free API key; hosts pixabay.com and cdn.pixabay.com |
| Internet Archive | Public-domain films (Prelinger, government) | Public domain or CC | No key; archive.org |
| DVIDS | US government video (power, industry, labs, space) | Public domain | A free API key; api.dvidshub.net |
| NASA images/video | Already in use | Public domain | — |
| CERN CDS, ESA | Science facilities | CC BY / CC BY-SA IGO | cds.cern.ch, esa.int |
| Storyblocks, Shutterstock, Getty, Pond5 | Very specific footage | Paid (enterprise APIs) | Only if the free ones fail |

## The coin (P1-041 "The coin is already in the air", Section C)
- Reuse P1-004 by editing, with no re-render: a new time remap (the tumble in long slow motion, mid-air, never landing), a tighter crop on the spinning edge, and the reverse.
- New angle: one image-to-video clip from a coin frame (there are no people, so the generated look is safe). Sent to Geoff first.
