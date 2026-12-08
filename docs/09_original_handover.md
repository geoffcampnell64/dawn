# The Dawn of the Superintelligence Era — handover

## What this is
A ~45-minute narrated YouTube video essay by Geoff. It is read by a text-to-speech clone of his voice.

- **Goal:** show the realistic best case for 2027–2040, with its struggles, so viewers see what there is to gain and why acting now matters.
- **Tone:** longing and optimism, like the short film *Wanderers*.
- **Voice:** Martin Wolf / Dwarkesh Patel. Each point is a plain judgement backed by a number or a mechanism, then what it means for a person.
- **Basis:** Geoff's superintelligence wargame, a simulation run about 4,000 times. All figures come from the typical successful run (the "medoid").

## The main thrust
1. **Two crossovers.** Machines pass people in thinking work in late 2028, and in physical work around 2041. The film lives in the gap between them, when we can design far more than we can build.
2. **Risk.** Several long-time researchers put the chance of disaster near a coin flip. The coin image recurs through the film.
3. **What it takes.** The Pact. Its international half is chip verification, outside testing and a US–China treaty. Its domestic half is an AI dividend passed before 2030.
4. **What the good version builds.** Mind (science and medicine), Engine (energy and chips), Hands (factories, water, food, the Moon) and Home (climate).
5. **Close.** The risks gathered in one place, ordinary people's leverage and one action this week, then wonder, then the coin.

## Status
- **Script: locked.** It is `script/… script v8.txt` (6,529 words, about 36 minutes at 180 wpm before pauses and visuals). The PDF is the same text laid out as an article.
- **Next phase: visuals.** Turn the chart list in `charts.md` into a shot-by-shot visual plan, choose tools, gather the outside datasets, and build the hero visuals first (the cubes, the two crossovers, the coin).

## Script structure
| Section | Words | Core |
|---|---|---|
| Cold open, title, Part One: The Two Crossovers | 1,163 | Cubes of work, METR, the takeoff loop, the two crossovers, the coin |
| Part Two: The Takeoff and the Pact | ~1,215 | Misalignment, the encryption episode, dual use, the Pact, the dividend, Alaska, "Suppose…" |
| Part Three: The Mind | ~1,250 | Riemann, Binder, labs and materials, quantum, virtual cell, malaria, 3 a.m. specialist, endometriosis, run of firsts, ageing |
| Part Four: The Engine | ~720 | 15 TW, gas bet, solar, grid, chips, fusion |
| Part Five: The Hands | ~830 | Zones, self-copying factories, labour gap, steel, desalination, food, the Moon |
| Part Six: The Home | ~680 | 43 Gt, heat, adaptation, aerosols, rock to flour |
| Ending | ~650 | Gathered risks, leverage and action, wonder, 2041, close |

## Locked decisions (don't reopen without reason)
- **No odds from the model.** The only model odds line is "racing runs failed at this point nearly half the time". Ignore the `odds` series in the data.
- **The coin is the main image.** It appears in the cold open, at the end of Part One, at the end of Part Two and in the close.
- **Charts:** linear axes only, with zoom-outs instead of log scales. Work is shown as cubes (1 cube = 1 trillion hours). No symbolic or abstract visuals.
- **Quotes appear as on-screen cards only, never narrated.**
  - Wells (1902) opens, with "and hidden in our loins" removed by an ellipsis.
  - Haldane, *Possible Worlds* (1927), closes.
- **No recurring character.** Each Part has one moment at the scale of a single person.
- **Terms:** say "thinking work" and "physical work", never "pile".

## Key numbers (end of 2040, medoid)
- Electricity: about 15 TW, a fifth of it for AI.
- Compute: about 2,000× today.
- Net CO2: 25 Gt. Removal: 4.6 Gt.
- CO2 peaks at about 450 ppm in 2040.
- Heavy industry on new processes: 36%.
- Deaths averted: 5.5M a year, about 37M in total.
- Robot fleet: about 18M in 2035 and about 750M in 2040.
- Machine thinking: 120 cubes in 2030 and 108,000 in 2040, against 9.2 human cubes. That equals about 48 trillion full-time workers.

## Open items
- Check the Haldane wording against the 1927 edition.
- Decide whether the coin-flip dot strip shows researchers' names.
- The solar share is "nearly half". Confirm it against the simulation's install rate.
- The visuals doc's sources table predates the final script. The script wins on any conflict, for example Riemann replaced Navier–Stokes and the desalination prices changed.
- **TTS pronunciation list:**
  - METR = "Meter"
  - Alpöge = "AHL-pur-geh"
  - Amodei = "Ah-moh-DAY"
  - Artemis II = "Artemis Two"
  - "2030s" = "twenty-thirties"
  - Put the call-to-action question in quotation marks.

## Links (Geoff's claude.ai artifacts)
- Visuals & Sources (original chart plan, sources, data checklist): https://claude.ai/artifact/3BrkVu1RS1ZJw3guXYZAJU
- Wargame round 4 report (the run the film uses): https://claude.ai/artifact/6MxFo7uGprKJfPegENAD4Q
- Wargame round 4 data, interactive charts and tech ledger: https://claude.ai/artifact/PHbrGkj3Wrvi9JijcMr5ZH
- Round 3 (build trajectory): https://claude.ai/artifact/6sxUvcBmHjYpKj3x6CokW9
- Round 3b (tech tree): https://claude.ai/artifact/Y434R2BCCPe1B7vbrxoigA
- Technologies of the superintelligence era: https://claude.ai/artifact/WKmVxq3u61uJaZ9kg75t3r
- Film source material handoff: https://claude.ai/artifact/Dcb7B3q9MjZar3hage5aHJ

## Files in this package
- `script/`: the final script (.txt) and the article PDF.
- `charts.md`: the chart and visual list, updated to the final script.
- `data/wargame_medoid_quarterly.csv`: electricity, AI power, compute, CO2, removal, ppm, deaths averted and industry share, quarterly from 2027 to 2040.
- `data/wargame_labour_by_year.csv`: human and machine thinking and physical hours, and the robot fleet, from 2027 to 2045. This drives the cubes and the crossovers.
- `data/wargame_round4_all_series.js`: every round-4 series, with percentile bands (s10/s50/s90) and the no-action twin.
- The wargame's Python model (params.py, model.py and the others) was delivered in an earlier chat and is not included here.

## Prompt to start the new chat
> I'm making a video essay, "The Dawn of the Superintelligence Era". The script is locked. Attached is my handover package: read `00 START HERE.md` first, then `charts.md`, and use the script and data as needed. Today we're planning the visual side. Help me turn the chart list into a shot-by-shot visual plan, recommend tools and a workflow for a solo creator, and lay out the next steps to finish the film. Keep the locked decisions.
