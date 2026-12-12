# AA-Robotics v0.1 (Artificial Analysis) — notes for evaluation (no film changes yet)
Source: https://artificialanalysis.ai/articles/aa-robotics (14 Oct 2026) + AA video update dated 11 Dec 2026 (chart frame).
- What: frontier language models in coding-agent harnesses (Codex / Claude Code / Antigravity, high effort) directly control a cheap 6-axis arm (Hiwonder NexArm) via an HTTP API; 4 cameras; 8 everyday tabletop tasks (press button, place crocodile toy, pour drink, tidy blocks into box + lid, shape matching, write "hello world", tallest tower, measure a box); zero-shot; human judge scores 0–100 with partial credit.
- Oct 2026 scores: GPT-6 Astra 69.4 (30 min, $16.36/task), GPT-6.1 Sol 64.6 ($1.93/task), Gemini 4 Argon 55.3 (52 min), Claude Opus 5.5 48.8, Claude Fable 5.1 46.3.
- 11 Dec 2026 chart (read from the video): GPT-6.3 Astra ~96 at ~22 min/task; GPT-6.2 Astra ~79 (~24 min); GPT-6.2 Sol ~78 (~17 min); Claude Fable 5.2 ~75 (~41 min); Gemini 4 Hydrogen ~58 (~52 min); Gemini 4 Carbon ~43 (~57 min). Arrow GPT-6 → 6.2 → 6.3 Astra.
- Humans: ~20 s per task (models ~100x slower); cheapest model ~10x the cost of a person at the US average wage ($37.81/h, BLS Sep 2026). 70% of spend on input context.
- Grasp success 28–45%. Mistake wall: models keep adjusting a passing result and undo it; report "flush" lids that aren't; push objects out of reach; ink on the writing box while testing pen contact, etc.
- AA's own framing: "frontier language models ... have indeed recently become capable of directly manipulating robot arms for simple tasks. Today, they are far too slow and expensive for any kind of production usage - nearly two orders of magnitude worse than human baselines. We expect this to change quickly."
- Caveats: v0.1, 8 easy tasks, one arm, human judge, near-saturated after ~2 months; Dec figures read off a chart. Clips/charts are AA's (permission or fair use + credit needed).

## Ideas under evaluation
1. Narration + chart (Part One Section C, near the robot lines L27–L33): e.g. "In October 2026, Artificial Analysis gave frontier AI models control of a robot arm and eight everyday tasks. By December the best scored ninety-six out of a hundred, but it still took over twenty minutes for jobs a person does in twenty seconds." + a METR-style score-vs-minutes chart with the GPT-6 → 6.3 arrow and a "human: 20 s" marker.
2. Mistake-wall montage: 3–5 s of AA's clips of clumsy robot-arm failures under the "robots are still too few / too clumsy" idea.
