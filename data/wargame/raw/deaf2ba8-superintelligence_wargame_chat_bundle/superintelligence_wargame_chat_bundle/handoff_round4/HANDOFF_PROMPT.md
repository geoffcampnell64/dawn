# Round 4 wargame: superintelligence world to 2040 — handoff prompt

## Who I am and what this is for
I'm Geoff, a millwright in London, Ontario. I run a YouTube channel about AI safety and AI's effect on society.

Over several rounds with Claude I've built a wargame of how the world changes from now (December 2026) to 2040 if superintelligence arrives soon. It covers energy, compute, CO2, governance, medicine, industry, science, society, security and dual-use risk.

My end goal is content showing the **realistic best case**. That case still has plenty of struggle and conflict. The content should show what we stand to gain, how unlikely it is, and why acting now matters. Don't map out the worst case; plenty of people already do that.

## Attached files
1. `Technology-Atlas-Expanded.pdf` — my 1,000-item technology atlas. It contains an embedded `technology-map.json` with nodes, prerequisites, windows, effort classes and hour ranges. Extract it with pypdf's `attachment_list`, running python `-I` from a separate directory.
2. `report1_medicine.md` — deep research run 1. Medical tech tree M001–M123, baselines, bottleneck compression, health gains by 2040.
3. `report2_society_security.md` — deep research run 2. Contents:
   - variables SOC-01–35 and SEC-01–30;
   - security capabilities CAP-01–33;
   - 13 actor profiles;
   - event cards EV-01–27;
   - public reaction paths A, B and C.
4. `report3_dual_use.md` — deep research run 3. Contents:
   - dual-use matrix DU-01–28;
   - the top 25 responsibilities;
   - convergence risks;
   - governance regimes G1–G10;
   - defensive capabilities D-01–31;
   - event cards W-01–25;
   - gate uplift estimates.
5. `wargame4_handoff.zip`, which contains:
   - `round3_params.txt` — every number and scripted milestone from rounds 3 and 3b, plus the physics limits;
   - `atlas2_industry.txt` — Claude-built industry tree IND-*, an asset-turnover model, and sector baselines (background knowledge, approximate);
   - `atlas2_science.txt` — Claude-built science tree SCI-*, field bottlenecks, and probabilities of discoveries that would change everything;
   - `atlas2_index_and_digest.txt` — the ID scheme, unified bottleneck codes, **baseline corrections B1–B8**, and digests of runs 1–2;
   - `sim.py` and `sim2.py` — the round 3b atlas scheduler. sim2 executes parts of sim.py and reads the atlas JSON from a hard-coded path; update the paths.

Read the files rather than asking me. Prior Docs (only if needed): round 3 https://claude.ai/artifact/6sxUvcBmHjYpKj3x6CokW9 and round 3b https://claude.ai/artifact/Y434R2BCCPe1B7vbrxoigA.

## What round 4 must be
Round 4 is a **simulation we narrate, not a story adjudicated by hand.**

### 1. Baseline = the real world as of December 2026
Use the facts in the research reports and the digest's B1–B8:
- the US/Israel–Iran war, with Hormuz closed or contested;
- New START lapsed, with no US–Russia limits; China at ~620 warheads; the Doomsday Clock at 85 seconds;
- Mythos-class AI that finds zero-day exploits, plus Project Glasswing (defenders get first access);
- an AI that beats 94% of virologists on the Virology Capabilities Test;
- the AI "paraphrase" study, in which AI-rewritten toxin sequences evaded DNA synthesis screening;
- the IMF's warning of an AI market correction;
- ~$198bn of data-centre projects blocked or delayed by local opposition;
- falling entry-level jobs;
- the rare-earth control suspension ending 10 Jan 2027;
- the November 2026 Trump–Xi principle that humans stay in control of military decisions.

Gulf compute hosting depends on the war ending. Let India, Japan, the Nordics and Canada compete for that capacity.

### 2. Nine gates
1. Control through recursive self-improvement.
2. No great-power war.
3. No catastrophic misuse.
4. No power seizure, and gains are shared.
5. The build-out happens.
6. Drawdown and climate.
7. Public consent and legitimacy.
8. Financial stability.
9. Nuclear stability without arms control.

Recompute the starting odds properly, with correlation. My prior is ~3–7% before actions and ~15–25% with actions; let the model decide.

### 3. One event deck
Merge into ~70 cards:
- round 3's cards (swarm, Volt Typhoon, Baltic attack, harvest-now-decrypt-later leak, weight theft, wet-bulb heat);
- EV-01–27;
- W-01–25;
- the science cards (classical cryptanalysis break, room-temperature superconductor, and the others in atlas2_science).

Deduplicate. Give each card:
- an annual base probability;
- multipliers from the current state (e.g. a regime exists, the war is active, public concern is above 60%);
- the gates it hits and by how much;
- the good-path absorber.

### 4. A Monte Carlo model in Python
Quarterly steps, 2027 Q1 to 2040 Q4.

**State variables:**
- AI power, compute and engineers by actor;
- world electricity;
- CO2 and carbon removal;
- post-quantum migration %;
- MAIM rung;
- US public concern %;
- youth unemployment;
- data-centre GW blocked;
- capex/operating cash flow, and an equity index;
- oil price and Hormuz flow;
- warheads and arms-control status;
- which of G1–G10 exist;
- the treaty, council and Taiwan status;
- deaths averted by medicine;
- share of heavy industry on new processes;
- science milestones;
- atlas, medical, industry, science and defence capabilities passed (extend sim2 to schedule M, CAP, IND, SCI and D records using the unified bottleneck codes).

**Couplings run both ways.** Examples:
- a market crash delays the build-out;
- synthesis screening lowers the biology card probabilities;
- a validated ageing surrogate unlocks the high health case;
- displacement without a dividend pushes public reaction from path A to path B.

**Milestones are outcomes, not dates.** Treaty timing, Taiwan, Russia joining and the arrival of superintelligence are all stochastic.

**Two arms with common random numbers:**
- **ACTION:** the five pre-2030 actions happen —
  1. mandatory global verifiable DNA synthesis screening;
  2. compute governance plus model-weight security;
  3. verified human-only nuclear command and control, plus a no-go on cyberattacks against it;
  4. defender-first AI coalitions for cyber, pathogen sentinels and content provenance;
  5. a standing scientific red-line body.

  Also test Dwarkesh's rule in early 2027: a model must be externally deployed for 60 days before it can be used for recursive self-improvement.
- **NO-ACTION:** none of these happen.

Run N ≥ 2,000 per arm.

**Outputs:**
- P(all nine gates) per arm;
- per-gate failure rates;
- distributions of the key metrics;
- the marginal value of each action, computed by removing one at a time.

Keep the model simple and transparent. Every parameter gets a source tag (SOURCED, DERIVED or ASSUMED) and lives in one params file I can edit.

### 5. Choosing the story
Narrate the **typical successful run**: the run, among those passing all nine gates, closest to the median on the key metrics (the medoid). Don't narrate a lucky 75th percentile run. For each era, add one short paragraph on how the matched NO-ACTION run diverged. Don't dwell on catastrophe.

### 6. Players (token-efficient agents)
Use sonnet subagents, each with a short shared briefing file, each returning one compact table covering every era (priorities, moves, threats, % of compute available, % of industry going to future tech, one in-character lore line with a fictional name). Run them **after** the model picks the successful run, so they flavour and sanity-check it rather than drive it. Feed back any moves that should change parameters.

Players:
- US government + labs + safety cell;
- China;
- Taiwan;
- Europe;
- Russia;
- Gulf + Global South;
- India + Japan + South Korea;
- Iran + Israel + Saudi Arabia;
- Brazil (voice of the Global South);
- the public and labour;
- the markets;
- the rogue deck.

### 7. Track and report quarterly
Per quarter: events drawn, gate status, running odds, and the state variables above.

Per era (2027, 2028, 2029–30, 2031–34, 2035–40), for each actor: focus, relationships, threats, the bottlenecks plus the tech that breaks them, compute available, and industry share. Also report what medicine, science and industry achieved.

## Deliverables
1. A **Docs artifact**: "Wargame round 4: the realistic best case to 2040".
   - Open with the odds: the gate table per arm, and how much each action adds.
   - Then the narrated successful run, era by era, with quarterly tables.
   - Then "what we gain" in health, climate, science and industry, against the no-action arm.
   - Then the scars.
   - Then sources and method.
2. An **audio-script version** for text-to-speech. Write it as a well-written article or script: no tables, numbers spoken naturally, nothing skipped. I listen to these while working.
3. The model code and params as files I can download.

## How to work
- **Before building, ask me the 2–4 most important decisions** in one question card. If I don't answer, use the defaults above.
- Stage the work and **save files to disk after each stage**, so a context compaction loses nothing:
  1. baseline + deck + params;
  2. model and runs;
  3. agents;
  4. the doc;
  5. the audio script.
- Use a task list.
- Be token-efficient. Read big files once and keep compact digests on disk. Don't paste data into chat. Don't re-research what the reports cover. Web-search only for anything after December 2026 or a clear gap, such as the UN World Population Prospects demographics flagged as missing in run 2.
- Label every figure SOURCED, DERIVED or ASSUMED. Flag friction points and weak assumptions proactively. Give opinionated recommendations with reasons.
- Keep dual-use content at the level of risk categories and governance, with no harmful technical detail.
- Chat replies are short and conversational; the work goes in files and the doc.
