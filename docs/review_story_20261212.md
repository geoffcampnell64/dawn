# Story editor review: "Dawn of the Superintelligence Era" (storyboard_0424)

Reviewer: story editor (R2). Read-only review. Nothing else was changed.
Material: `script/parts/*.txt` (locked script, L-numbers), the 33 contact sheets in `review/storyboard_0424/` (one frame every 4 s, 320 px) with their narration windows, `docs/01_brief.md`, `docs/02_decisions.md`. For number checks I also used `data/wargame_labour_by_year.csv`, `data/wargame_medoid_quarterly.csv`, `data/climate_sim_v2.csv` and `data/wargame/v5/data/film_numbers.csv`.

**Timestamps.** Every time below is a storyboard time (SB, master 0424). The re-paced cut is about 2:20 longer, and the added time is spread through the narration, so a time later in the film shifts further: add about 3.3 s per minute (about ×1.055). The fix list in section 7 also gives the estimated v3 time (≈v3). Script lines (L-numbers) are the reliable anchor.

**Limits of the material.** At 4 s sampling a card or caption shorter than 4 s can fall between frames, and small text at 320 px often can't be read. Following `docs/review_plan_20261212.md`, I did **not** report clipped chart titles at the top-left: the lead confirmed that the storyboard's timestamp box covers them and that they are intact in the film. Items marked *verify* are ones I could not confirm at this resolution.

---

## 1. Core message

**As the film delivers it, in one sentence:**
Machines will out-think us within about two years and out-build us about twelve years later. If, in the gap between those crossovers, we lock in a verifiable international Pact and a way of sharing the gains before ordinary people lose their leverage around 2030, the result is an era of cures, clean abundance and a repaired climate. The odds are close to a coin flip, and the window to tip them is now.

**Is that the message the brief intends?** Mostly yes. The brief asks for "the realistic best case for 2027–2040, struggles included, so viewers see what there is to gain and why acting now matters." The film delivers *what there is to gain* very strongly. It delivers *why acting now matters* strongly at both ends (Parts One and Two, and the ending) but lets it lapse through the middle. The film drifts in four places:

1. **The deadline thread goes silent for 23 minutes.** "Before 2030" and "leverage" are set up at 15:20–15:56 (L57) and are not mentioned again until 39:32 (L137). The only reminder in between is L109 (30:36–31:06), which is also the weakest image passage in the film. Parts Three to Six (16:44–38:42, about 22 minutes) are a gains catalogue. A viewer leaves remembering malaria maps and moon launchers more than the deadline.
2. **"Struggles included" turns into bottlenecks.** In the middle, the struggles are mostly engineering limits: power, permits, grid, transformers. The human cost of the gap (L109) gets about 30 s and a 12 s close-up of a care worker's hands. The Pact is called back only by the booklet at 37:16–37:20 and in one line about chemical plants (L111, 31:50, over a placeholder).
3. **The odds get muddled.** The film gives a coin flip (L1, 0:14–0:22), then "1 in 10 to 1 in 4" from lab leaders (L35, 7:32–7:44), then "nearly half" for racing runs (L41, 9:48–9:56 on screen as 45%). At 38:52 a chart also puts about "4,9xx of 10,000 simulated futures" in the went-badly pile. Those are the Pact-world runs: `film_numbers.csv` gives 49.5% badly wrong to 2040 under the Pact. This breaks the locked rule "No odds from the model", and it tells the viewer the Pact barely helps. That undercuts the whole argument.
4. **Parts Four and Five become a technology showcase.** Photonics, reversible computing, stacked chips, electromagnetic launchers, orbital tugs and debris lasers give the film wonder but don't advance the argument. That is acceptable on purpose, but it is where the film feels least like an argument. Realism also suffers from month-precise forecast dates ("Mar 2032", "Sep 2038") at 23:08–23:36.

---

## 2. Critical ideas: set-up, payoff, and whether the picture makes them land

| # | Idea | Set up (SB) | Developed / paid off (SB) | Does the picture land it? | Rating |
|---|---|---|---|---|---|
| 1 | **The two crossovers** | L1 0:00–0:22 (office, port, laser cutter); Part One card with the gap ruler 0:40 | L25 cubes 5:12–5:40 (2028, 2029, 2040 "~840×", "20,000× all human work"); L31 robots bar 7:04–7:08; **L33 "Two crossovers" chart 7:16**; the ruler on every Part card; L109 ruler over crowd 30:40; **L145 "machines pass people" 41:52–41:56** | Yes. The cubes and the 7:16 two-panel chart are the film's clearest data images, and 41:52 closes the loop. On the linear axis the thinking crossover in the 7:16 chart is a small blip (the 5:12 cubes show it better). *Verify*: the machine-thinking area at 7:16 looks yellow, which elsewhere is the human-thinking colour (house rule: machine = cool). | **STRONG** |
| 2 | **The gap** (design ≫ build; what gets built first and for whom) | L33 7:16–7:28, "In the gap: one year, 2035": design 13,450 vs build 0.11 trillion h (7:20–7:24) | L105 29:24–29:40 ("still mostly people"; a factory designed in an afternoon vs 5 years of permits); L109 30:36–31:06; L145 41:52 | The 7:20 design/build image is excellent but is on screen for only about 8 s. Then "what gets built first, and who it's for" (the moral half of the idea) plays over a generic house foundation (7:28). The 29:36/29:40 afternoon-vs-five-years pair is a strong payoff. L109 is weak (see 3.9). | **OK** |
| 3 | **Takeoff risk** | L9–L13 1:50–3:24 (METR, risk update, Claude's share, one researcher one week, the generations chart) | L39–41 8:04–9:56 (drift handed down, "misaligned", spotlight test, 59% vs 17%, rubber-stamp approvals, "what its staff read", race chart 45%); L47 template tree 11:40–11:48; L135 38:52 | Yes. The abstract generation threads (8:20–8:52) and the leaked-answer squares (9:08–9:12) are the film's best abstract-to-concrete pairing. Weak spots: 9:32 hands on a laptop and 9:36–9:40 the night Earth under "some paths end in catastrophe... takes control for our own good", and the sunny park at 9:44, which reads as utopia (see 5). | **STRONG** |
| 4a | **Pact: verification** | L49 "a set of agreements" card 12:40; the booklet with two halves 12:44–12:48 | L51 12:52–13:24: H100 with location and workload readout, "Hard to hide" map, "A treaty that rests on evidence", "Watching what leaves", sensors both sides build | Yes, concrete and well paced. | **STRONG** |
| 4b | **Pact: independent testing** | L53 13:28 | 13:28–14:00: outside evaluators, "proof without disclosure", the 60-day calendar, the METR doc; longer list 14:04–14:20 | Yes. 14:04 is ORNL's *Frontier* (a public science supercomputer) under "securing model weights", which is the wrong kind of machine. | **STRONG** |
| 4c | **Pact: access in exchange for verification** | L55 14:20 "None of it holds if it stays national" | 14:24–14:56 US–China globe (compute, models, revenue, the incident channel, the climate share); the booklet filled at 15:04; signed by the US and China at 16:20–16:24 | Partly. This is the core bargain of the Pact, but the image is an unusual polar-view globe with small labels. It never shows the *exchange*: verification going one way and access coming back. "China included" isn't visible. The signed booklet at 16:24 rescues it. | **OK** |
| 4d | **Pact: dividend and job guarantee** | L57 15:08–15:28 (road crew, intelligence curse, resource curse, "while people still have leverage") | L59 15:32–15:56 fund and step diagram; 16:00 "a job for anyone who wants one"; Alaska 16:04–16:16; **tested in L109 30:56–31:06**; L137 leverage chart 39:36–39:40 and the letter 39:56–40:03; L147 family meal 42:24 | The dividend lands (the step diagram and the Alaska chart are clear). The job guarantee gets 4 s. The *test* of the domestic half (L109) is a 12 s close-up of hands on a knee captioned "growing as fast as the jobs disappear", which shows no race between two curves. "A far larger resource" (16:16) compares the Alaska fund (a stock) with world labour income (a yearly flow), which is apples and oranges. | **OK** (dividend STRONG; test WEAK) |
| 5 | **The clean build-out** | L93 "The bet" 25:28–25:52 (turbines beside a data centre, CO2 from the race's gas plants) | L95–97 solar, sodium batteries, grid 25:56–27:48; L123 emissions fall 35:04–35:20; L131–133 removals and Mauna Loa 37:24–38:20; L135 "gas plants keep running" 39:00; L137 "permitting and grid reforms" 39:52 | The bet and the emissions curve are strong, but the mechanism in between is mostly placeholder: the exploded panel at 26:04–26:08, **robots installing solar at 26:24–26:28**, and the transformer / SST / line-stringing at 27:36–27:44. "Grows more than tenfold" has no image. The phrase "clean build-out" never appears on screen, so nothing ties The Bet (25:36) visually to its payoff (35:16). | **OK** (WEAK until the placeholders are filled) |
| 6 | **What changes for people** | L3/L5 workers 0:44–0:48 | 3 a.m. fever 21:36–21:40 (best person-scale moment); malaria children 20:52–20:56; endometriosis wait 22:20–22:28; housing "30–50% cheaper" 30:28–30:32; water 32:04; tutor 40:32–40:36; languages 40:40–40:48; the child born in 2026 42:16–42:20 | Health lands. Housing doesn't: "the difference between renting and owning" plays over a tower crane. **Part Four has no person-scale moment** (decision: "Each Part has one moment at the scale of a single person"). Several human shots are generic stock (elderly couple 24:08–24:16, NYC crosswalk 30:36–30:44, family meal 42:24). | **OK** |
| 7 | **What viewers can do** | L57 "passing laws before 2030" 15:28 | L137–139 39:32–40:16: leverage shrinking after 2029, "Where do your representatives stand?" card, treaties, grid reforms, "Dear representative" letter, leave publicly together | The content is right, but it is brief. The one concrete action, the question, is on screen for about 7 s (39:56–40:03) and is cut before "before 2030?" settles. Then 90 s of wonder montage (40:18–41:52) and the close push it out of short-term memory, and there is no end card to screenshot. | **OK** |

**Recurring devices that work.** The **Pact booklet** (12:44, 15:04, 16:20–16:24, 37:16–37:20) is the best through-line in the film: clauses fill in, get signed, and gain a "planetary cooling" clause. It should come back where the Pact is tested (L109, L111) and in the ending (L135/L137). The **coin** is placed correctly at 0:28, 7:48–7:56, 16:36–16:40 and 42:32, but its last appearance shows the wrong face (see 5 and 7).

---

## 3. Where the script is weak and the picture must compensate

Each proposal gives what to show, under which words, and for how long. All of them are picture-only.

1. **L1 "Several of the researchers... a coin flip" (0:14–0:22).** The claim belongs to named people, but the image (0:24) is a survey of 1,580 researchers whose medians are nowhere near a coin flip. *Show:* the coin, starting to spin, on the word "coin flip" (move it forward about 6 s from 0:28). If Geoff approves the open item, show a dot strip of the named researchers' estimates clustered near 50%. 5–6 s. Drop the survey.
2. **L5 "picture each trillion of them as a cube" (0:52).** The frame says "1,000 = 1 trillion hours" (1,000 voxels), so the viewer reads "1,000" while hearing "trillion". *Show:* a single cube with one label, "1 cube = 1 trillion hours of work", 4 s. Move the voxel scale to the corner legend.
3. **L19 "AI 2027... economists at Anthropic... better than even odds" (3:32–4:16).** The chart adds an unnarrated band, "1,580 AI researchers, surveyed Dec 2024", that competes with the two sources being read. *Show:* only the AI 2027 milestones and an "Anthropic economists, Dec 2026" marker as each is named. Dim or drop the survey band. The 44 s hold then follows the words.
4. **L21 "On screen, every number from the simulation carries this mark" (about 4:40–4:44).** The mark only ever appears as a small legend and corner tag. *Show:* the mark large and centred for 3 s on "this mark", then animate it into its corner slot. Then use it **only** on simulation outputs (see 6.3).
5. **L41 "a system takes control for what it judges to be our own good... People then live comfortably and no longer decide anything that matters" (9:36–9:48).** Night Earth and then a sunny park read as a happy ending. *Show:* reuse the 9:24 sign-off ladder with the human chairs now empty while "approved" stamps keep landing, 4 s, before the park. Then hold the park with a slow desaturation or a faint grid overlay, 4 s, so the comfort reads as loss.
6. **L55 "access in exchange for verification... China included" (14:20–14:40).** This is the most important abstract term in the film. *Show:* a two-sided exchange diagram (verification evidence going one way: chip accounting, inspected data centres; guaranteed access coming back: compute, capable models, a revenue share), with the US and China labelled, 8–10 s. Then the globe.
7. **L57 "the intelligence curse" (15:12–15:20).** Refinery and desert images carry the "resource curse" but not the new term. *Show:* a one-line on-screen definition under "intelligence curse": "when a country's wealth no longer comes from its people's work", 4 s.
8. **L95 "the amount built each year grows more than tenfold by 2040" (about 26:22).** This sentence has no image, and the next one is a placeholder. *Show:* two bars, solar installed per year in 2025 vs 2040 (×10+, with the simulation mark), 4 s, then the robots-install-solar shot.
9. **L109 "the dividend and the job guarantee have to grow as fast as the jobs disappear" (30:56–31:06).** *Show:* reuse the 15:24 leverage chart (people's share of work falling) and lay the 15:48 dividend steps over it, rising to meet the fall, 8 s. Then flash the booklet's domestic page with "tested" stamped on clause D1–D3, 2 s. Cut the care-worker close-up to 3 s or move it to "Millions of people end up competing for the work that's left".
10. **L101 "more than ten times the power used to heat its plasma" (29:04–29:08).** The current chart is a log-log Lawson plot, which breaks the linear-axes rule and is unreadable for a lay viewer. *Show:* a linear bar of "power out ÷ power in": today's magnetic-confinement record (under 1), then "early 2030s: more than 10", 5 s.
11. **L107 "a factory cell can make a copy of itself" (29:56–30:00).** A CNC lathe doesn't show self-copying. *Show:* a schematic of one cell outlined, then two, then four, matching the capacity-doubling chart that follows (30:08), 5 s. Or use real footage of robot arms assembling robot arms.
12. **L107 "the difference between renting and owning" (30:28–30:32).** *Show:* a person-scale beat, such as a young family at a front door with keys, or a "for rent" sign turning into "sold", 4 s, after the crane.
13. **L85 "five and a half million people a year" (23:44).** The chart has an unlabelled-looking "60 million" bar. *Show:* label it "of about 60 million deaths a year worldwide" so the 5.5 M has an anchor, held 4 s.
14. **Part Four person-scale moment (missing).** *Show:* under L95 "carry the power through the night" (about 26:44), a single home or clinic in a sunny village lit at night by solar and batteries, 5 s, before the sodium-battery containers.
15. **L83 "Expert forecasts... a string of firsts" (23:08–23:36).** The month-level date labels ("Mar 2032", "Oct 2033", "May 2034", "Feb 2036", "Sep 2038", "Jun 2040") claim precision the narration doesn't ("around 2032", "late 2030s"). *Show:* years or ranges only.

---

## 4. Structure and rhythm

**Part lengths** (SB, then ≈v3; word counts from `script/parts`):

| Part | SB span | Length | ≈v3 length | Words |
|---|---|---|---|---|
| Cold open (L1) | 0:00–0:36 | 0:36 | 0:38 | (in P1) |
| One: The Two Crossovers | 0:40–7:58 | 7:18 | ~7:42 | 1,323 incl. cold open |
| Two: The Takeoff and the Pact | 8:00–16:42 | 8:42 | ~9:11 | 1,547 |
| Three: The Mind | 16:44–24:46 | 8:02 | ~8:28 | 1,346 |
| Four: The Engine | 24:48–29:18 | 4:30 | ~4:45 | 747 |
| Five: The Hands | 29:20–34:30 | 5:10 | ~5:27 | 859 |
| Six: The Home | 34:32–38:42 | 4:10 | ~4:24 | 721 |
| Seven: The Ending | 38:44–42:38 | 3:54 | ~4:07 | 691 |
| Title out | 42:40–42:48 | 0:08 | ~45:09 end | |

**Shape.** The film is front-loaded with argument (Parts One and Two, 0:00–16:42, about 39% of the runtime) and back-loaded with action (Seven). The middle 22 minutes are three to four catalogues. Part Three is as long as Part Two but has no argument beat after Binder (18:10).

**Sagging middle.** There are two soft zones:
- **20:00–24:46, the medical catalogue** (about 20 items in under 5 minutes: implants, malaria, gene drives, TB, flu, antibiotics, telehealth, wearables, sewage, buildings, endometriosis, cervical cancer, blood pressure, six "firsts", deaths averted, life expectancy, ageing). Each item is well illustrated, but nothing links back to the gap or the Pact. The 3 a.m. fever (21:36) is the high point. Everything after it feels like more of the same.
- **32:40–34:30, the rapid list** (rail, nuclear cargo ships, e-waste, minerals, fermentation, cultured meat, irrigation, Moon, launcher, tugs, debris, space solar), with four placeholders in this stretch.
- Picture-only remedies: (a) bring the Pact booklet back at L109 and L111 so the middle checks in with the argument; (b) after 23:48 "37 million", cut straight to the life-expectancy chart and trim holds; (c) at 32:40–33:20 make shots shorter and rhythmic, a deliberate montage of about 3 s each, instead of 8 s holds, so the list reads as a sweep and not a lecture.

**Repetition and restatement.**
- **L3 / L5 double statement (0:44–1:12).** The narration in the 0424 master has an older L3 ("about three and a half billion people go to work. Roughly six in ten adults have a job... a little over 40 hours a week... something like eight trillion hours"). L5 then repeats the same facts ("three point six billion people... a little over forty hours... nearly eight trillion hours"). The locked L3 is now "In an ordinary week, most of the world's adults go to work." *Verify* that the re-paced VO uses the current L3. If not, it is the clearest unintended restatement in the film. (Audio, not script.)
- **Thinking crossover stated four times** (L1, L25, L33, L65). L65 at 16:48–16:56 re-shows the same "2030: machines about 200 trillion hours vs people about 2" image as 5:12–5:20. It works as a bridge into Part Three, but trim the hold to 4–5 s.
- **The odds stated four ways** (see 1.3).
- **"In this version" / "in the simulation"** recur about 20 times. That is a script tic, noted for Geoff only.
- Restatements that work: L61's recap of the Pact (paired with the signed booklet), the gas-plant callback L93→L135, and the gap closing L33→L145.

**Chapter cards as signposts.** They work as rhythm (the same template, with the Earth rising higher card by card into "The Home", which is a nice progression). As *signposts* they are weak:
- The gap ruler ("thinking · late 2028 … physical · around 2040") is identical on every card, and from Part Four on its "physical" label sits over the bright Earth disc and can't be read (24:48, 29:20, 34:32).
- The subtitle "the simulated run that goes well · 2027–2040" repeats on every card.
- Parts Two to Six have voiced titles. L15 (the film title) and L17 ("Part One...") are **not voiced**, and the title has moved from after L13 (about 3:24, script order) to 0:36. *Verify* whether this is intended. Restoring the script order would give a 3½-minute cold open that ends on "held back by the physical world of chips and power plants", which is a stronger hook than ending on L1.
- Part Seven's card is in the film (per the lead), but both 4 s samples at 38:44/38:48 show only the globe. That means its title is on screen for less than 4 s, shorter than the other cards. Hold it 4–5 s like the others.
- *Proposal (picture-only):* give each card one line of on-screen text naming the question the Part answers. For example: Two, "Can the takeoff be kept under control?"; Three, "What does a superintelligence discover?"; Four, "What powers it?"; Five, "Who builds it, and who is it for?"; Six, "Can it repair the planet?"; Seven, "What will it take?" Highlight on the ruler the stretch of the gap that the Part is mostly about.

---

## 5. Visual-to-audio fit: where the image fights, illustrates the wrong thing, or lags

| SB | Words | Problem | Type |
|---|---|---|---|
| 0:04–0:10 | L1 opening sentence | *Verify:* the Wells card seems to share the screen with the first narration sentence. A quote card needs clean air to be read (decision: quotes are cards, never narrated). Give it 6–8 s before the VO comes in. | fights |
| 0:24 | "a coin flip" | A 1,580-researcher survey illustrates a claim about a few named researchers. The coin (0:28) arrives about 6 s late, on "the version that goes well". | wrong thing, lags |
| 0:52 | "each trillion... a cube" | "1,000" headline contradicts "trillion". | fights |
| 1:04–1:08 | 1900 → today | The rolling year counter shows "today" under 1950 and 2015. | label |
| 3:32–4:16 | AI 2027 / Anthropic economists | An unnarrated survey band dominates the chart. | fights |
| 4:56–5:00 | AGI definition | Unnarrated figures ("320 million engineer-equivalents", "4.x billion") flash while the narration defines AGI. | competes |
| 7:28 | "what gets built first, and who it's for" | A generic house-foundation pour. The moral half of the gap idea gets the blandest shot in Part One. A better shot: the 7:24 design/build bars with one "build" slot lighting up and a question mark over who it serves. | wrong thing |
| 9:20 | "keep approving decisions they can no longer follow" | The self-copy graphic ("rented servers, another country") belongs to the previous sentence and lags it by about 4 s. | lags |
| 9:32–9:40 | "Some of these paths end in catastrophe... takes control for our own good" | Hands on a laptop, then the night Earth: neither reads as catastrophe or as benevolent takeover. | wrong thing |
| 9:44 | "People then live comfortably and no longer decide anything that matters" | A sunny park reads as a positive future. | fights |
| 14:04 | "securing model weights" | ORNL *Frontier* (a public science machine). | wrong thing |
| 16:16 | "a resource far larger than Alaska's oil" | Fund balance (a stock) vs world labour income for one year (a flow). | logic |
| 20:12–20:20 | "Malaria kills around six hundred thousand people a year" | Red-cell SEM without the number. The map of where malaria kills arrives 24 s later (20:36). | lags |
| 24:08–24:16 | "Curing cancer outright would add only two or three years" | Elderly couple in a park. The "+2–3 years" bar appears 30 s later (24:36). | lags |
| 29:56–30:00 | "a factory cell can make a copy of itself" | A single CNC lathe. | wrong thing |
| 30:56–31:06 | "the dividend and the job guarantee have to grow as fast as the jobs disappear" | 12 s close-up of a care worker's hands. The idea is a race between two curves. | wrong thing |
| 32:32–32:36 | "coastlines from North Africa to the Gulf that are bare sand today" | The image is the Almería greenhouse coast again (Spain, already shown at 32:24), and it is green, not bare sand. | wrong place |
| 38:44–38:52 | "The runs that went badly... mostly failed during the takeoff" | The Part Seven card's glowing Earth sits under the first risk sentence. Then a chart shows Pact-run failure counts (see 6.4). | lags / rule |
| 39:56–40:03 | "what is your plan for sharing the gains from AI before 2030?" | The letter card cuts away about when the question ends. The film's one concrete action gets no hold. | too short |
| 42:32 | "None of it is guaranteed, and the coin is still in the air" | The coin is shown face-on, **skulls side up**, not in the air. That contradicts "still in the air", and it is the last coin image before the hopeful last sentence. | fights |
| 42:38–42:48 | after the last line | About 2 s of air before the title, then 8 s of title. The last line needs a held breath (longing, per the brief). | rhythm |

---

## 6. Errors: factual, label, continuity, house rules

### 6.1 VO / continuity (audio fixes, no script change)
1. **"an hour of hours"** at about 5:55 (L27). The script says "an hour of ours". This is a TTS error and needs that word re-rendered.
2. **Stale L3** in the 0424 VO (0:44–0:56), see section 4. Re-render to the locked L3 if the re-paced master still carries it. It also brings in a figure ("three and a half billion") that contradicts L5's "three point six billion" seconds later.
3. **L15 / L17 not voiced**, while L37, L63, L89, L103 and L121 are. Either voice them or decide that the opening title and Part One are silent by design. Note this in `02_decisions.md` either way.

### 6.2 Labels and imagery
4. 32:32–32:36: "North Africa to the Gulf" is shown over Spanish imagery (Almería).
5. 0:52: "1,000 = 1 trillion hours". 1:04–1:08: "today" under 1950 and 2015.
6. 33:36: "Artemis II · April 2026". *Verify the launch shot.* At 320 px it looks like a single-core vehicle on a pad with four lightning towers (SLC-41 style), not SLS on 39B.
7. 17:40: *verify* the Goldbach label reads "open for 284 years" (1742→2026). One frame reads like "254", which may be a counter mid-animation.
8. 14:04: *Frontier* under model weights (see 5).
9. 23:08–23:36: month-precise expert-forecast dates (see 3.15).

### 6.3 The simulation mark is used on things that aren't simulated
L21 promises that "every number from the simulation carries this mark", and L21 itself says science, medicine and space come from **expert forecasts**. The film has a separate "EXPERT FORECASTS" tag (23:12–23:36) and a legend that separates the two (4:28–4:44). Yet the "≈SIMULATION" tag appears on, at least: the malaria fronts map 20:40, the TB cure 21:04, new antibiotics 21:08, telehealth 21:24–21:32, the wearable 21:44–21:48, sewage/air sensing 21:52–21:56, the endometriosis wait 22:20–22:28, blood pressure "1 in 2" 23:04, AI steering plasma 28:52–29:00 and fusion gain 29:08. That breaks the film's own sourcing promise. Swap to the expert-forecast tag, or none for illustrations.

### 6.4 House-rule violations (`02_decisions.md`)
10. **No odds from the model.** At 38:52–38:56 the "Runs that went badly" chart is headed by a count of roughly 4,9xx of 10,000 simulated futures. That matches Pact option B "badly wrong to 2040" (49.5%) in `film_numbers.csv`, so it is a model-odds figure, not the one permitted line (racing runs, about half). Remove the count and keep the shape (takeoff spike, then the slower failures).
11. **Linear axes only.** The fusion gain chart at 29:04–29:08 is log-log ("log scale" on both axes).
12. **The Haldane quote closes the film.** It isn't in 0424 (42:40–42:48 shows only the title). `review_plan_20261212.md` lists "Haldane close" for v3, so confirm it's there.
13. **Machine = cool, human = warm.** *Verify* the yellow-green fill for machine thinking at 7:16.
14. **One moment at the scale of a single person per Part.** Part Four has none (see 3.14).

### 6.5 Numbers: the script and the data agree, but the brief is stale
The narration matches the current data. Labour v5 CSV: machine thinking 224.6 trillion h in 2030, about 187,700 in 2040 (×835), robots 28.6 M (2035) and 1,482 M (2040), robot physical work 7.56 vs human 6.9 trillion h in 2040. Medoid end of 2040: 17.4 TW, 25% for AI, compute ×4,556. `climate_sim_v2`: removal about 6.8 Gt, net about 15 Gt (≈35% of today), ppm peak about 457. On-screen labels follow the script (17 TW, a quarter, 4,500×, about 30 M / 1.5 B, 455).
15. **`docs/01_brief.md` is out of date** (script v8): 15 TW, a fifth, ~2,000×, 25 Gt net, 4.6 Gt removal, ~450 ppm, robots 18 M / 750 M, thinking 120 / 108,000 cubes, "about 4,000 times" (the script says 10,000), physical crossover "early 2041". Anyone building a label from the brief will get it wrong. Update the brief (doc only, no film change).
16. **Compute at 4:20** reads "2040 · ×3,6xx" (*verify*). L99 and the shots at 27:56 and 28:24 say about 4,500× / ×4,556 at the end of 2040. Label 4:20 as the end of 2040 too, or drop the number.
17. **Two climate sources disagree.** `wargame_medoid_quarterly.csv` peaks at 448.5 ppm with net 18 Gt at the end of 2040 (about 42% of today). `climate_sim_v2.csv` gives about 457 ppm and 15 Gt (about 35%). The script and the charts (35:20 "a third", 38:16 "455") use `climate_sim_v2`. Make sure no chart draws from the medoid series.
18. **"Solar... supplying nearly half"** (L95, caption at 26:32) is still listed in the brief as **not in the data package**. Close that open item before lock.

### 6.6 Placeholders still in the cut (about 60 s in total)
26:04–26:08 exploded panel (side panel) · **26:24–26:28 robots installing solar** · 27:36–27:44 transformer / SST / line stringing · **29:48–29:52 the SEZ** · **31:52–32:03 modular chemical plant** (carries "a nerve agent / a fertiliser") · 34:08–34:16 electromagnetic launcher and orbital tug · 36:12 coral nursery · 38:36–38:43 basalt quarry · 42:04 ocean planet. Story priority is in bold: those carry an argument, the rest carry wonder.

---

## 7. Ranked fix list: top 15, picture-only

| Rank | SB (≈v3) | Fix | Why it matters |
|---|---|---|---|
| 1 | 38:52–38:56 (≈41:00) | Remove the "≈4,9xx of 10,000" count from "Runs that went badly". Keep the takeoff spike vs slower failures with no denominator. | It breaks the no-model-odds rule and tells viewers the Pact fails half the time, which undercuts the core message. |
| 2 | 42:32–42:48 (≈44:52–45:09) | The final coin must be **in the air**: edge-on or mid-spin, catching the limb light, never the skull face. Hold 3–4 s of silence after "making it so" before the title, then the Haldane card (confirm it's in v3). | The last image has to match "the coin is still in the air" and the brief's longing and optimism. |
| 3 | 0:14–0:28 (≈0:15–0:30) | Under "a coin flip", cut to the coin (move it about 6 s earlier). Remove the 1,580-researcher survey (or replace it with the named-researcher dot strip if Geoff approves). | The film's thesis image lands on the thesis words, and a misattributed source goes. |
| 4 | 20:40–29:08 (≈21:48–30:43) | Swap "≈SIMULATION" for the expert-forecast tag on every medicine, fusion and science visual listed in 6.3. Under L21 (≈4:55) show the mark big for 3 s on "this mark". | The film's own sourcing promise; credibility with sceptical viewers. |
| 5 | 30:36–31:06 (≈32:16–32:48) | L109: replace the 12 s care close-up with the leverage chart and rising dividend steps (reused 15:24/15:48 assets, 8 s), then the booklet's domestic page stamped "tested" (2 s). | This is where the middle reconnects to the argument and to "struggles included". |
| 6 | 39:44–40:03 (≈41:54–42:15) | Hold the letter card with the full question in quotation marks, "What is your plan for sharing the gains from AI before 2030?", for at least 6 s after the VO ends. Add an end card after the title (and Haldane) restating the three steps (find where your representatives stand · vote for chip treaties and grid reforms · ask the question), 8–10 s. | The single action viewers can take must survive 90 s of wonder montage, and be screenshot-able. |
| 7 | 26:20–26:28 (≈27:46–27:51) | Fill the robots-installing-solar placeholder. Before it, add a "solar installed per year, 2025 vs 2040 (×10+)" bar, 4 s. | This is the mechanism of the clean build-out. It is currently a grey card. |
| 8 | 14:20–14:56 (≈15:07–15:45) | Add a two-way exchange diagram for "access in exchange for verification" (verification one way; compute, models and revenue share the other), with the US and China labelled, 8–10 s, before the globe. | The core bargain of the Pact is the film's least visualised idea. |
| 9 | 9:36–9:48 (≈10:08–10:20) | Reuse the sign-off ladder with the human chairs empty, 4 s, then hold the park desaturating, 4 s. | It removes the one place where a failure mode looks like a happy ending. |
| 10 | 32:32–32:36 (≈34:19–34:23) | Replace the Almería image under "North Africa to the Gulf" with real bare coastline (for example Egypt's north coast or the Gulf), labelled "today: bare sand". | It is a factual mislabel. |
| 11 | 29:04–29:08 (≈30:39–30:43) | Replace the log-log fusion chart with a linear "power out ÷ power in" bar (today's record vs more than 10 in the early 2030s). | House rule, and lay readability. |
| 12 | 20:12–20:36 (≈21:18–21:44) | Bring the "Where malaria kills today" map (with 600,000) forward to "kills around six hundred thousand people a year". Move the red-cell SEM to "single-dose cure". | It anchors the biggest human number in Part Three at the moment it is spoken. |
| 13 | 24:06–24:36 (≈25:25–25:57) | Show the "cure cancer: +2–3 years" bar under the cancer sentence. Trim the elderly couple to 4 s and let the ageing bar extend at "fifteen years". | The argument of L87 is a comparison, and the image should make it at the moment it's spoken. |
| 14 | 0:52–1:08 (≈0:55–1:12) | Headline "1 cube = 1 trillion hours of work"; drop "1,000"; show "today" only on 2026. | The film's unit of measure must be unambiguous in its first ten seconds. |
| 15 | 7:28 (≈7:53) and the Part cards 8:00 / 16:44 / 24:48 / 29:20 / 34:32 / 38:44 | Replace the foundation pour under "what gets built first, and who it's for" with the design/build bars plus a "for whom?" beat. On the Part cards, add a one-line question per Part, keep the "physical" label readable off the Earth disc, and hold the Part Seven title 4–5 s. | It turns the gap from a statistic into a choice, and makes the cards true signposts. |

**Next tier (do if time allows):** the Part Four person-scale shot at about 26:44 (3.14). Expert-forecast dates as years (23:08–23:36). The "60 million" label at 23:44. The housing beat at 30:28 (3.12). The self-copying cell at 29:56 (3.11). The intelligence-curse definition at 15:12 (3.7). Dim the survey band at 3:32–4:16. Swap *Frontier* at 14:04. Fix "A far larger resource" so it compares like with like (for example a year of Alaska payouts vs a year of AI levy) at 16:16. Fill the remaining placeholders in story order (6.6). Bring the booklet back at L111 (31:50) and at L135/L137 (about 39:00–39:40), with clauses dimming as the leverage chart shrinks. Make the 32:40–33:20 list a 3-s montage.

### Audio-only fixes (no script change, but VO credits)
- Re-render "ours" in L27 (≈6:14).
- Confirm L3 in the re-paced master is the locked line. If not, re-render L3.
- Decide whether L15/L17 are voiced.

### Script-level recommendations (need Geoff's approval: the script is locked)
1. **The odds, said once and clearly.** L1 (coin flip), L35 (1 in 10 to 1 in 4) and L41 (nearly half) come from three different populations. A minimal edit to L35, such as "...land between one in ten and one in four, and many researchers outside the labs put it far higher", would reconcile L1 and L35 for the viewer.
2. **Keep the deadline alive through the middle.** One clause at the opening of Part Five (L105), such as "...and the laws that share the gains have to be in place before this happens", would bridge the 23-minute silence between L57 and L137.
3. **L109 deserves weight.** It is the film's only human-cost passage in the gap and sits between housing and steel. Consider moving it to open Part Five (straight after L105), or adding one person-scale sentence.
4. **Trim Part Three by about 30–45 s** to ease the sag: for example L73's first two sentences, the last sentence of L77 ("Buildings clean their air..."), and one of L83's firsts.
5. **The ending order.** The call to action (L137–139) comes before 90 s of wonder (L141–143), so the action is far from the last line. Option A: move L141–143 to before L135. Option B (smaller): end L147 with a callback, for example "...the slow, specific work of making it so, starting with one question to the people who represent you."
6. **Part Four has no person-scale line** (decision rule). A single sentence in L95 would do, for example a clinic in the Sahel running its fridge on sunlight through the night.
7. **Data open items before lock:** "solar nearly half" (L95) is not in the data package. "About a third" net emissions (L123) holds for `climate_sim_v2` (35%) but not for the medoid quarterly series (42%). Confirm which source is canonical. Then update `01_brief.md` to the current numbers.
8. **Verbal tics:** "in this version" / "in the simulation" about 20 times. Cutting about a third of them would help pace and is a pure trim.
