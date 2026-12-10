# Section C plan: L29–L35 (5:12.6 → ~6:58)

Plan only. Times absolute, from vo/P1/words.json. **New L35 ends 6:56.8: Part One is ~4.4 s longer than the breakdown's 6:52.**

| # | Time | Narration under it | Picture · move | Source | Build · payoff |
|---|---|---|---|---|---|
| C1 | 5:12.6–5:19.0 | "Physical work runs on a slower clock. Every robot has to be built, and so does everything behind it, the" | Robot arms welding car bodies, sparks the only light; locked off | REAL: DVIDS depot welding cells (PD), Commons, Pixabay (AI-filtered) | — |
| C2 | 5:19.0–5:22.3 | "motors, gearboxes, batteries and sensors," | Look B glass actuator exploded on one axis (motor, strain-wave gear, encoder) + one cell; 2.5D orbit, each part lit on its word (6.54/7.30/8.18/8.86) | GEN still ($0.03; TCR1/15 crops + real actuator photo); labels in code | — |
| C3 | 5:22.3–5:26.1 | "the factories that make them and the power those factories run on." | Aerial: factory, substation, power lines, low sun; slow drift | REAL: Pixabay/Commons | — |
| C4 | 5:26.1–5:41.1 | "At the end of 2026, more than 5 million industrial robots are at work, nearly all of them robot arms on production lines. Humanoids are the newest arrivals, with about 60,000 shipped in 2026, almost all by Chinese companies." | Unit chart P1-032a (1 square = 10,000): 500 glass-ink squares fill on "5 million" (15.42–16.72); "robot arms on production lines" (19.1); 6 burning-edged squares on "60,000" (23.68); "China ≈ x%" on "Chinese" (27.26). Squares always drift, ink moving inside | CODE; IFR *World Robotics* (4.66M end 2024 + installs; 2026 labelled estimate); shipments [research: TrendForce/IDC/Omdia] | Sliver = payoff, held 1.3 s |
| C5 | 5:41.1–5:47.1 | "They matter because they can work anywhere built for people, including the factories that make more robots." | Real humanoid in a human-built space (aisle, stairs, door), wide, locked | REAL (notes) | — |
| C6 | 5:47.1–5:52.7 | "For the next few years, those supply chains set the pace, and they take years to expand." | Time-lapse: factory frame rising, golden hour, people small in hi-vis (I6/I9) | REAL: Pixabay, DVIDS/USACE | — |
| C7 | 5:52.7–6:13.0 (continuous into C9) | "The joints alone make up roughly half of what a humanoid costs. Once robots are building most of the robot factories, the number made each year grows with the fleet itself. In the simulation, the fleet reaches about 18 million by 2035, and about 750 million by 2040, close to the point where robots do more physical work than people." | (a) Cost bar by the assembled glass actuator, "joints ≈ half" fills on "half" (6.96). (b) Bar breaks into squares that spawn squares, faster as they multiply ("illustrative"). (c) Squares fall into year bars, linear axis to 20M, IFR solid, sim hatched from "Dec 2026"; 18.3M lands on "18 million" (17.06); 2036–40 punch out, axis zooms to 800M on "750 million" (19.9–21.6). (d) "close to the point" (22.7): re-axis to "physical work, trillion h/yr": people ember flat ~6.9, robots ink to 3.9 (2040) | CODE; cost: Morgan Stanley *Humanoid 100*/BofA BOM [research], estimate; WG labour CSV | 750M held 1 s; lines held to line end |
| C8 | 6:13.6–6:20.9 | "So there are two crossovers, about 12 years apart. Thinking work first, and physical work around 2041." | Same chart: robot line crosses 2041 on "crossovers" (0.64); camera rises to reveal the thinking panel above on a shared axis (P1-027: ivory vs ink, already crossed); bracket "≈12 years" (1.6–2.4); 2028 pulses on "Thinking" (3.5), 2041 on "2041" (5.9) | CODE; WG labour | Gap shaded, held 1.4 s |
| C9 | 6:20.9–6:26.3 | "This film lives in the gap between them, when we can design far more than we can build." | Push into the gap: per year, machine thinking (fills frame) vs robot physical work (sliver); "design ≫ build" by height alone | CODE; WG labour | — |
| C10 | 6:26.3–6:31.5 | "The decisions that matter in those years are about what gets built first and who it's for." | Big build site/port, low sun, people small in hi-vis (I1/I6); slow push | REAL: Pixabay, DVIDS/USACE | Replaces the empty port: the line is about people |
| C11 | 6:31.5–6:47.1 | "Nobody can calculate the odds of getting through that gap precisely. The people running the leading labs are among the most optimistic, and even their estimates of disaster land between one in ten and one in four. We wouldn't accept odds like that for a bridge or an airliner." | Linear 0–100% strip "estimated chance of disaster" draws (0–2.6); named, dated dots on "estimates" (8.0); band 10–25% on "one in ten … four" (9.6–11.4); bridge (13.9) and airliner (14.5) dots land at ≈0 | CODE; sources below | Band held 4 s |
| C12 | 6:47.1–~6:58.3 | "Those odds are not fixed yet. They move with the choices people make over the next few years, and what follows is the version where those choices go well, and what it took." | **The coin**, see below | EDIT of P1-004 | — |

## Data check (WG labour CSV)
- Fleet: 2027 5.6, 2035 **18.3**, 2040 **755.8**. These match the narration. No 2026 row; IFR covers ">5 million". **Check whether the simulation's fleet includes humanoids or service robots (IFR's stock is industrial only)**; caption the two sources apart.
- Physical crossover: robots 6.44 vs people 6.93 (2041), 9.21 vs 6.97 (2042), so ≈2041.2–2041.7. Supports "around 2041". In 2040 robots do 56% of people's hours: "close to" is fair.
- Thinking crossover: the yearly totals only cross between 2028 and 2029. "Late 2028" needs the quarterly series from wargame_round4_all_series.js. Gap ≈12.5–12.8 years: "about 12" is fair but rounds to 13; flag.

## Odds sources [research: verify]
Amodei 10–25% (Logan Bartlett interview, Oct 2023; "25%", Axios AI+, Sep 2025) · Musk 10–20% (Abundance Summit, Mar 2024; "20%", 2025) · Hassabis and Altman give no number: caption "lab leaders who have given a figure", invent nothing · Bridge: EN 1990 β = 3.8 over 50 yrs (≈7×10⁻⁵) · Airliner: IATA Safety Report 2024, fatality risk per flight.

## Humanoids (C5)
1. Commons CC (Unitree / UBTech / AgiBot categories; World Robot Conference 2024/25; Beijing half-marathon, Apr 2025; World Humanoid Robot Games, Aug 2025) and VOA video (public domain).
2. Company editorial licence (e.g. UBTech Walker S in car plants): written permission; Geoff's call.
3. NASA Robonaut 2 on the ISS or DARPA Robotics Challenge 2015 (both public domain): honest for "built for people" only with a caption; not Chinese, not 2026.
4. Pixabay "humanoid" is mostly CG: reject.
- **Generated humanoids look fake** (gait, hands, sterile floors), and a generated factory scene poses as filmed fact. At most, a look-B glass object study of a real model, after a reality brief.

## The coin (C12)
- P1-004 tumbles evenly (skulls fr 36–42, hand 66–72, skulls 96–102, edge 108–120). The opening settles it on the hand; **here it never settles**.
- Edit only: make a 96 fps minterpolate copy of frames 40–120 (coin_remap.py method) and play it forward at a constant ~0.35×, near the top of its arc. Skulls and hand turn under the hard key in equal measure. It reaches **edge-on** (fr ~114) on "took" (6:56.3), keeps turning ~1.5 s, then cuts. No freeze, landing, reverse or new render.
- Cut in on "Those" (6:47.1). Risk: a fair spin can read as 50/50. The 10–25% strip before it carries the number. Do not weight the timing toward the hand (that would be a hidden claim).

## Risks
- C2 and C3 (3–4 s each) are short for the slow-pacing rule. Alternative: one 7 s shot, the glass dissolving into the aerial.
- The only generation is C2 (~$0.03–0.06), after a reality brief.
