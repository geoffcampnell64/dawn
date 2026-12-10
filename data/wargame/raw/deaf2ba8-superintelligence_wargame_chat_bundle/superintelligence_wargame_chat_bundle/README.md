# Superintelligence wargame: everything from the rounds 1–3b chat

Bundled 10 Dec 2026. This covers rounds 1, 2, 3 and 3b, the three deep research runs and the round 4 handoff.

**What is not here:** round 4 itself. That means the Pact (ACT) vs racing (NOACT) Monte Carlo, the nine tests, the ~4,000 runs per arm and the medoid run. All of those were built in the separate round 4 chat, so only that chat holds them.

## Folders

- `code/`: the round 3b atlas scheduler (Python 3, standard library only).
  - `sim.py`: first version of the scheduler. It defines the 10 branches, the actor priority weights, the human-hours supply and the robot multiplier. `python3 sim.py <human-hours scale>` writes `res_<scale>.json`.
  - `sim2.py`: the version used for round 3b. It adds a capital budget, fixed minimum durations, anchors to round 3 dates, rival duplication and lag before results spread between actors.
    - Usage: `python3 sim2.py <test-time multiplier> <demo-budget fraction> <tag>`.
    - Round 3b runs: `fast` = `1.0 0.10`, `base` = `1.5 0.10`, `cons` = `3.0 0.05`.
    - The model is deterministic, with no randomness. Re-running `base` reproduces `res2_base.json` byte for byte (verified when this bundle was made).
  - `stats.py`: the summary tables used in the round 3b doc (branch counts, medians, cumulative curves).
  - Run everything from inside `code/`. Paths point to `../source_documents/technology-map.json` and `../results_round3b/`.
- `results_round3b/`: scheduler outputs. `res2_{fast,base,cons}.json` are the three runs in the round 3b doc. `res2_{slow,lowcap,slowlow}.json` and `res_*.json` are sensitivity and earlier test runs.
  - Each file has `done`, mapping node ID to [year passed, actor], and `inprog`, holding items still underway at the end of 2040.
  - `chart.json` is the source of the round 3b chart: cumulative capabilities passed per year for the fast, base and conservative runs.
- `world_model_v2/`: the world model extensions written after the research.
  - `atlas2_industry.txt`: the industry tree (IND-*), the asset-turnover model and sector baselines. Written from background knowledge, so treat the numbers as approximate.
  - `atlas2_science.txt`: the science tree (SCI-*), a table of what bottlenecks each field, and probabilities of game-changing discoveries.
  - `atlas2_index_and_digest.txt`: the ID scheme, unified bottleneck codes, baseline corrections B1–B8 (the Iran war, the New START lapse and others), and digests of research runs 1–2.
- `handoff_round4/`: the package that started the round 4 chat. Contents: `HANDOFF_PROMPT.md`, `round3_params.txt` (every round 3/3b number and scripted milestone, plus the physics limits) and `wargame4_handoff.zip`.
- `source_documents/`: the atlas PDF, `technology-map.json` extracted from it (1,000 nodes and 125 families), the Superintelligence Strategy paper (Hendrycks, Schmidt and Wang) and the Robot Port Economy briefing.

## Get these from the chat or the doc pages (not files in this bundle)

**Docs.** Open each one and use its ⋯ menu, then Export (Markdown, Word or PDF):
- Compute to 2040: physics, strategies and limits: https://claude.ai/artifact/QYv2o5XhN2MEfKwS5Xj1G9
- Wargame round 2: https://claude.ai/artifact/19dpZB6q1qhQB1CApzjoYL
- Wargame round 3, the good path to 2040: https://claude.ai/artifact/6sxUvcBmHjYpKj3x6CokW9
- Wargame round 3b, the tech tree to 2040: https://claude.ai/artifact/Y434R2BCCPe1B7vbrxoigA

**Deep research reports.** These are the report cards in the original chat. Copy or download each one and save it with these names:
1. `report1_medicine.md`: medicine and health to 2040 (M001–M123).
2. `report2_society_security.md`: society, legitimacy and security (SOC, SEC, CAP and EV records, plus actor profiles).
3. `report3_dual_use.md`: dual use and catastrophic risk (DU, G1–G10, D and W records, plus gate uplift).

**Round 3b audio script.** This is in the chat only.

## Known limits of the round 3b scheduler
- It is a game model, not a forecast. Test calendar times and prerequisite depth drive the results.
- Priority weights decide which actor is credited first. That attribution is the least certain output.
- The capital cost of $150 per reference hour is an assumption. The atlas gives hours, not dollars.
- Open items are discounted after the run (80% for analysis gates, 30% for physical ones), not inside the simulation.
