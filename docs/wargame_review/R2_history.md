# R2: History of the wargame's decisions (rounds 1-4 to the film)

Sources: chat bundle `data/wargame/raw/deaf2ba8-…/` (README, handoff, round3_params, sim/sim2, results_round3b, world_model_v2), `raw/0e6e3005-Dawn_deep_research/`, `raw/41735069-…/docs/09_original_handover.md`, `data/wargame/v4/`. Script refs are `file:line (L-id)` in `script/parts/`.

## 1. The rounds

| Round | What it was | What changed, and why |
|---|---|---|
| 1-2 | Hand-written scenario chats. Only claude.ai doc links survive (round 2 doc, a physics/compute primer). | **No content on file.** Nothing in the repo shows what round 1 assumed. |
| 3 | "Good path to 2040", **adjudicated by hand at the 75th percentile**. Fixed trajectory (AI power 25 GW→5.5 TW, compute 35M→825B H100e, engineers 20M→60T, electricity 19 TW in 2040), scripted milestone dates (SI 2029 Q1, treaty 2030 Q1, dividend 2031), six gates with guessed odds (3%→14% naive; 5-10%→20-30% correlated). | First quantified build-out, taken from the physics primer's H100e-per-GW curve and Claude's judgement. |
| 3b | Deterministic atlas scheduler (`sim.py`, then `sim2.py`) over Geoff's 1,000-node atlas: 895 of 1,000 capabilities demonstrated by 2040 (base). | Added a capital budget ($150 per reference hour, ASSUMED), minimum durations, rival duplication, and **anchors that pin 13 nodes to round 3 dates**. Early `res_*.json` runs are degenerate (941 of 949 credited to the US), so sim2 replaced them. Round 3b also raised removal to ~10 Gt and CO2 in 2040 to ~428 ppm. |
| Research runs 1-3 + world model v2 (3 Dec) | Medicine M001-123; society/security (SOC, SEC, CAP, EV, actors); dual use (DU, G1-G10, D, W). Claude then wrote industry (IND) and science (SCI) trees **from background knowledge, unverified**. | Run 2 forced baseline corrections B1-B8 (Iran war, New START lapse, capex/OCF 0.94, $198bn of blocked data centres, entry-level job losses, rare-earth cliff). |
| 4 (seed 20261203) | Geoff's handoff: "a simulation we narrate, not a story adjudicated by hand". Monte Carlo, quarterly 2027-2040, 65 cards, nine tests, ACT vs NOACT on common random numbers, 4,000 runs per arm, narrate the **medoid** "not a lucky 75th percentile". | Three gates added (consent, finance, nuclear). Milestones became hazards. Result: ACT 701 (17.5%), NOACT 263 (6.6%); medoid run 34. |
| Film-side (5-10 Dec) | Policy research (Pact package), fact-check, labour layer, v4 export. | The fact-check flagged robots, engineer-equivalents, drawdown and lunar shading as beyond published evidence. The cubes and robots were fitted beside the model (`film_labour_layer.py`). |

## 2. Key modelling decisions and their justification

- **SI timing is an input**: lognormal, median 2029. Justified by the round 3 script and the research premise ("SI ~2029, no pause"), not by the model. The medoid's SI is 2029.5.
- **Build-out = round 3's 75th-percentile path, run on a slower or faster build clock.** The medoid's clock only reaches 2037.7 by 2040 (compute 222B, not 825B H100e). So the "typical" run is typical *on top of* an optimistic path.
- **Control hazard calibrated so NOACT control passes ~50%.** That echoes round 3's hand-guessed "control 50→70". The racing ~45% failure is mostly a calibration input, not a finding.
- **Hazards are mostly ASSUMED.** In `parameters.csv`: 79 ASSUMED, 37 SOURCED, 10 DERIVED and 100 untagged rows.
- **Institutions are random hazards.** The 12 player agents did not run in the loop; the player-adjusted variant gives ACT 18.0%.
- **ACT = A1-A5 only.** The 60-day rule (R60, 18.5%) and the shared-gains compact (LDIV, 23.7%) are separate arms.
- **Removal is halved without a treaty.** CO2 starts at 428 ppm and uses a one-box carbon model.
- **The labour layer** (ramp centred on 2029.5, 8,760 h per engineer-equivalent, robot path fitted to 18M/750M) is film judgement, not model output.

## 3. Where the script depends on these

- `00_cold_open_and_part1.txt:11` (L21): "four thousand times, with different policy choices" — really one arm, plus its twin. It also says the simulation "covers... robots", which it does not.
- `:13` (L25): late-2028 crossover, 120 and 108,000 cubes, 48 trillion workers — all from the labour layer. Its 48T counts ~2,250 h per worker, against the model's 12-18T engineer-equivalents that the fact-check already called "scenario-only".
- `:16` (L31) and `:17` (L33): robot fleet and the 2041 crossover are fitted, but narrated as "in the simulation".
- `02_takeoff_and_pact.txt:3` (L41): "nearly half" = NOACT test 1 at 45.2%, which includes C35 warning shots (strict loss of control 39.3%). It is calibrated (§2).
- `:8-14` (L49-L61): the Pact = chips, testing, treaty, dividend. The 701 runs **exclude** the dividend lever. In the medoid the dividend starts in 2031 Q3 and the treaty in 2030 Q3.
- `03_mind.txt:12` (L85): 37M deaths averted is a medicine ramp derived from run 1 (40% build clock, 60% calendar).
- `04_engine.txt:2` (L91): 15 TW, against round 3's 19 TW. `:4` (L95): the solar share has no model series.
- `06_home.txt:2,6,7` (L123, L131, L133): 4.57 Gt removal and a 450 ppm peak, against round 3's 8-10 Gt and a 432-441 ppm peak.
- `07_ending.txt:1` (L135): "mostly failed during the takeoff". By my count, irreversible failures in NOACT are 3,055 of 4,000, and 58% of them fall within 1 year before to 3 years after SI ("mostly" holds only narrowly). ACT is 1,921 (48%), 59% of them in that window. Great-power war without nuclear use is excluded from these counts.
- `:2` (L137): "sharing the gains... before 2030" — the medoid's dividend comes after 2030.

## 4. Unclear points and contradictions

1. **The film's Pact is not the ACT arm.** The policy report cites the LDIV figure (17.5%→23.8%), but the film's numbers come from ACT without LDIV.
2. **75th percentile vs medoid.** Round 4 rejected a lucky path but kept round 3's 75th-percentile build-out as its spine.
3. **Round 3 vs round 4 climate and energy.** Removal 8-10 vs 4.6 Gt; 2040 CO2 428-432 vs 450 ppm; electricity 19 vs 15 TW. Round 3b's 2040 ppm equals round 4's 2027 starting value.
4. **"In the simulation"** is used for things the model does not contain: robots, solar share, cubes.
5. **Aerosols.** The research premise has SAI starting in the mid-2030s under a compact (L129). The model has only unilateral SRM as a test-6 failure (C52), with no planned deployment.
6. **Odds language.** L1's coin flip (unsourced) vs the model's irreversible share: ACT ~48%, NOACT ~76%. Test 7 (concern ≥60%) is the biggest failure mode and is sensitive to the concern rebase (ACT 12.4% without it).
7. **Rounds 1-2 and the round 4 chat itself are not on file.** The rationale for most ASSUMED hazards lives only in `params.py` comments.
8. **Foundations are largely Claude-authored.** Atlas expansion, IND/SCI trees and the robot-port briefing are unverified background knowledge.

## 5. What Geoff should decide before v5

1. **Which arm is "the Pact"?** Recommend ACT+LDIV (and possibly R60) to match L49-L61 and L137, then re-pick the medoid.
2. **Spine:** keep round 3's 75th-percentile build path, or rebuild it to a median/sourced path, given L91 and L133 depend on it?
3. **Control calibration:** keep the ~50% racing prior, or source it? L41 rests on it.
4. **Outcome classes:** confirm the outcomes_audit framework, and whether non-nuclear great-power war and ≥10k-death misuse count as "badly wrong".
5. **Bring robots and the solar share into the model**, or relabel L21/L31/L95 as "our scenario".
6. **Model SAI explicitly**, as a planned compact vs a shock.
7. **Re-source the most sensitive ASSUMED hazards** (control, treaty, concern rebase, dividend), and adopt README §9's fixes: per-run seeds, magnitudes, loss-of-control modes, endogenous SI timing.
8. **Recover the round 4 chat rationale and the round 1-2 docs** before rewriting history lines.
