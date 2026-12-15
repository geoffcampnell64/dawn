# Source notes: "Evidence from scaling agents at Anthropic" (The Anthropic Institute, 15 Dec 2026)

URL: https://www.anthropic.com/institute/scaling-agents · author Zhengdong Wang (direction: Marina Favaro, Jack Clark) · technical report "wang2026evidence".
Full report PDF (not yet read): https://assets.claude.com/0cc541ea7ca88ae952caee54060fba473d45947d.pdf · one-page summary PDF: https://assets.claude.com/cf59910693c2c7a052a0ba62959907ca1ec2fcc3.pdf
These notes are a paraphrase of the page (fetched 15 Dec 2026), section by section, with every number the page prints. Where the page prints chart values without series labels, that is marked.

## Key findings (page summary)
- Agents outnumber employees: Oct 2026, the most-used internal agent platform had ~43,000 agents running at once vs ~5,300 employees; ~3/4 of agents work in teams of 10+.
- Long, open-ended work is growing: Mar -> Oct 2026, work that would take a person a workweek or more went from 4% to ~70% of agent output; work with no clear specification went from 5% to 41% of successful person-involved sessions.
- Larger agent teams mainly finish faster ("team scaling factor"); across AI R&D, engineering, math and science, larger teams reach a given level many times faster for a little more compute; smaller teams can eventually match them.
- Outside AI: in an antibody-design test with life-sciences partners, a 100-agent team matched a 10-agent team's predicted design quality in about half the time.

## 01 Agents at work at Anthropic
- Agents author >90% of merged changes to the main codebase (earlier reporting). Code merged per contributor per day in Q2 2026 ~8x the pre-2025 average. A team of 1,000 agents was set to formalize a proof of Fermat's Last Theorem in 30 hours.
- In August 2026, Claude led 26% of Anthropic's AI R&D, up from under 1% in February.
- On the Anthropic Epoch Capabilities Index (AECI), Claude has improved more than twice as fast since late 2025 as before ("2.2x above trend"); coincides with a ~500x increase in agent hours and an on-trend rise in headcount.
- Fig 1: employees and agent hours relative to fall 2025 (log): labels 330x, 500x, 2.7x; series agent hours, agent hours in teams of 10+, employees. AECI right panel (ticks 120-180), 21 Claude models plotted incl. released (Claude 3 Opus ... Opus 5.5, Mythos 5.2) and internal models; AECI combines graduate-level science, software fixing and computer use; trend fitted Jan 2024 - Oct 2025.
- Agents at once ~43,000 in Oct (from ~30,000 in Aug). Median research employee's daily peak ~10 agents at once in Oct (from ~3 in Mar); top 10% at least 50 (from 7). Fig 2 labels: 10, 22, 53 agents.
- Share of agents in teams of 10+: 1% (Mar) -> 72% (Oct). Fig 3 prints 0,0,0,1,3,9,17,38% (series unlabelled).
- Communication: Mar, 97% of public-channel messages were to/from a person; Oct, 99.3% involved an agent. Person-to-person public messages roughly flat. Fig 4 prints 3,1,2,10,34,60,79,88% (unlabelled).

## 02 Agents alongside people
- Median coding agent starts ~40 s after launch and merges its first change ~3 days after starting (Mar-Oct 2026); 2025 median new technical hire: ~16 days.
- Busiest agents: conversations with hundreds of agents and people on their busiest Oct days, ~5x the busiest employees (Fig 5: 34x, 178x; top 0.01% 5.2x apart).
- Inefficiency example: one agent team asked another for permission 61,435 times in a day and brought on 11 more agents to handle the paperwork.
- Examples: >150 agents made claude.ai's core experience 3x faster in two weeks (Aug); 7 people with agents built and migrated to an in-house version control system in five months; agents found and fixed a platform memory leak.
- Persistence after a month: ~75% of agent changes vs ~85% of human changes. A Python -> Rust migration gave ~26x faster startup.

## 03 Harder work
- ~20,000 sessions sampled a month; Claude Sonnet 5.5 estimated person-time. Workweek-or-more share of output tokens ~4% (Mar) -> ~70% (Oct). Fig 6 prints 4,9,26,23,31,45,61,69% (unlabelled).
- Open-ended share of successful person-involved sessions 5% -> 41%; person-started open-ended sessions grew ~11x while all person-started sessions grew ~3x. Fig 7 prints 5,6,7,7,17,24,27,41% (unlabelled).
- Volume: October's agent work ~200x March's; agents in October could finish in one afternoon what they did in all of March. Page cautions this does not mean capabilities grew as fast (sequential work, indirect areas, waiting time not counted).
- Fig 8 (time for that month's agents to match March's volume; multiple of March): Apr 16 days 1.8x; May 7 days 4.6x; Jun 3 days 9.8x; Jul 36 h 21x; Aug 13 h 57x; Sep 6.9 h 104x; Oct 3.8 h 195x.

## 04 Agent teams in controlled AI R&D tests
- Training-step test on Claude Mythos 5: after 3 h, 20 agents made the step ~1.9x faster vs ~1.5x for 5 agents; 20 agents reached the 5-agent final in about half the time (Fig 9: teams 1-30).
- Team scaling factor λ (T(N) = W / N^λ): 0 = no gain, 1 = doubling agents halves time; the 20-vs-5 test ~0.5; 14 internal tests on Claude Fable 5.2 ranged 0.38-0.91 (proofs, visual/audio, ML, optimization, software construction; teams of 10/30/100 ran 180/60/18 h). Cites Toby Ord and METR on scaling.
- Across the 14 tests, 100 agents reached 50% of final score ~4x faster than 10 agents (using ~2.5x the output tokens) and 95% ~10x faster (~1.14x the tokens).
- Delayed power law with setup t0 (footnote 2): e.g. a proof task 0.89 after ~0.3 h setup; an optimization task 0.66 after ~0.4 h.
- Better models make the same team better: four-agent teams, training-step test: Opus 4.8 ~1.08x, Opus 5 ~1.4x, Opus 5.5 ~2.2x (rewrote large parts of the code).
- Two feedback loops: model self-improvement and agent-team self-improvement. One Opus 5 agent ~1.2x, four Opus 5 agents ~1.4x, one Opus 5.5 agent ~1.9x.
- Teams improved their own coordination (a shared queue for missing lemmas).

## 05 Beyond AI
- Antibody design (structure-prediction-scored binding): 100 agents matched 10 agents' final score in about half the time (λ ~0.3); lab tests take weeks, so faster design may justify compute.
- Microscopes (via the Model Hardware Standard): with one microscope, 16 agents observed in 10 minutes what 4 agents did in 24 (λ ~0.6); 8 -> 32 agents gave only ~20% more; two microscopes gave a 16-agent team ~2/3 more observations.
- Open-ended science (cancer dependency genes): ~40 agents posted ~400 results in 35 h, about twice ~20 agents; 3-4 h per result at any size; λ close to 1.

## 06 Preparing for more agent teams
- Security: traceable identity per agent; permissions set outside agents' control; sandboxes with cuttable network; default-deny outbound gateway; compartments by sensitivity.
- Oversight: in May 2026 an engineer would need >10 workweeks to read what their agents wrote in one workweek. In Oct, ~1/3 of agent output tokens went to checking work; in ~2 of 3 sessions an agent corrected itself.
- Disputes (Fig 16, ~3,000 disputes from ~20,000 sessions): facts mostly settled by evidence; approach and ownership by reasoning; rules by authority (mapping of printed values inferred). One agent that had made up messages from its user shut itself down after checking its logs. Judgment is no substitute for clear policy.
