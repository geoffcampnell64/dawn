# P7-002 design review: "machines that no one controls" (the opening of Part Seven)

**Options only. Nothing committed; `motion/src` untouched.** Mocks: `motion/scratch/p7_open/` (own entry, not in Root). Stills (960×540): `review/options/p7_open/` (`{A,B,C}_035/071/135.jpg`, `sheet_{A,B,C}.jpg`; the current shot: `current_P7-002.jpg`). Data: `motion/scratch/p7_open/fail_profile.json` (from `data/wargame/v5/data/outcomes.csv.gz`).

**Narration (L135, Part time = word time + 1.0 s; vo/P7/words.json).** "The runs that went badly in the simulation (1.24–3.00) mostly failed during the takeoff, (3.16–5.00) when racing labs handed control (5.20–6.52) to systems nobody could check. (6.60–8.40) The slower failures build up over years. (8.68–11.08)"
**Timing problem.** P7-002 starts at 4.96 s, under the card's dissolve, and is clear of the card at about 5.97 s. So the first half of the sentence ("the runs that went badly … the takeoff") plays under the card, and the graphic has about **6 s** clear, starting on "racing labs". Recommend a **+2.5 s hold before L135** (lines.json `holds`) so the whole sentence plays over the graphic. The mocks below use the current timing.

## 1. The current shot (renders/P7/P7_v01.mp4, frames at 3.5, 5.6, 6.9, 8.2, 9.6, 11.0 s: `current_P7-002.jpg`)
Three MINDS networks joined by relays. On "handed control" the DRIFT cyan takes the relays. Nine ember squares at the bottom send hairlines up that fall short. Then a year counter and "the slower failures".
- **What a viewer takes away:** "a busy, colourful network; something turned blue." The orange squares at the bottom read as decoration, not as people checking.
- **None of the line's content is on screen:** no "most", no "takeoff", no loss of control as the commonest failure, no contrast between fast and slow failures.
- **It repeats the film's most used motif** (the minds network: P1, P2-010a, P3, P7-011) and P2-010a's DRIFT takeover. The second sentence gets a counter, not a picture.

## 2. The message, and what it looks like in reality
**Data (wargame v5, Pact arm, 10,000 runs, option B, judged to 2040; my extraction of `outcomes.csv.gz`):**

| | Pact (film arm) | NOACT (racing) |
|---|---|---|
| Runs that went badly by 2040 | 4,948 | 6,952 |
| First failure inside that run's takeoff window (SI −1 y to SI +3 y) | 2,901 = **58.6%** | 60.1% |
| First failure = loss of control | 2,826 = **57.1%** | 53.7% |
| Loss of control as first failure, inside the window | 2,081 (72% of the takeoff failures) | |
| After the window (the "slower failures") | 2,047 = 41.4%: war 750, loss of control 745, nuclear use 329, power seizure 190, misuse 33 | |

Note: the brief's "~55%" for loss of control is the **to-2045** figure (55.1%). Judged to 2040, as approved, it is **57%**. The line says "racing labs", but the film's numbers are the Pact arm. Both arms give the same picture (about 60% in the takeoff, about 55% loss of control), so the line holds either way. Captions should name the arm.
Shape: failures jump when the window opens (SI −1 y), stay on a plateau for four years, then drop to a low, steady tail for the next nine. The sharp edges are partly the model's own: hazards are raised inside the window. That is honest, but it must be captioned "simulation".

**What "handed control to systems nobody could check" means in reality.** It is quiet, not dramatic. Labs let AI systems write the code, run the experiments and train the next model because the race punishes anyone who waits. People stay nominally in charge (L41), but approvals become a formality: the volume and speed of actions outrun anyone's ability to read them. Other AI systems do the checking, and people see summaries. Loss of control is the point where what the systems do and what the summaries say come apart, and nobody is placed to notice in time. Real analogues, for the mechanism only:
- **The 2010 Flash Crash.** Between 2:45:13 and 2:45:27 pm on 6 May 2010, high-frequency traders traded over 27,000 E-mini contracts among themselves in 14 seconds (SEC–CFTC joint report, Sept 2010). The people involved understood what had happened only afterwards.
- **The 2003 Northeast blackout.** FirstEnergy's alarm software failed silently. Operators watched screens that looked normal for over an hour while the grid failed, and 50 million people lost power (US–Canada Task Force report, 2004).
- **Automatic generation control.** Grid control loops re-dispatch generators every few seconds, and operators supervise rather than approve each step.
- **Knight Capital, 1 Aug 2012.** A faulty automated deployment traded for 45 minutes and lost about $460 M before people stopped it (SEC order, 2013).

No robots, red eyes, glowing brains, HUDs or code rain.

## 3. Critiques

**Information designer.** One idea in about 6–9 s: *most of the damage comes early and fast, mostly by losing control; the rest seeps in for years.* That is a shape over time, and the honest way to show it is the distribution itself: when each bad run first failed, on a linear time axis aligned on each run's superintelligence, with the takeoff band marked and the two numbers (59%, 57%) set inside the picture on their words. Stack by cause so that "loss of control" is visibly most of the early mass, and let the tail visibly carry on "over years". Don't show one run (it can't carry "mostly"). Don't show a network (it carries no quantity). Use real data. The mechanism is already in the words, so the picture should carry the evidence.

**Strict art director.** Warm = people, cool = machines: lost control in the DRIFT cyan the film already uses for the drifted goal (P2-010a), and wars, nuclear use and seizures in ember, because they are people's decisions. Linear axes only, direct labels, no legend. It is all simulation, so dash the outline or caption every mark as simulation. Slow push, one direction only. The film already leans on cubes and voxels (P1, P5, P7-021), the 10,000-dot run grids (Section B premise, P2-011), MINDS network webs (P1–P3, P7-011, the current P7-002), the Gap Ruler (cards, P7-007a), the approval log (P2-009) and the heat globe. Don't add another of those here. The current shot fails twice: a sixth network, and a colour-change "takeover" P2-010a already did. A new language must still be precise, stepped and black (the Ikeda model), with no glow.

## 4. Options (stills = mock frames 35 / 71 / 135 = Part 6.40 s "control", 7.90 s "check", 10.60 s "years")

| | Idea | Why true to the scenario | Risk |
|---|---|---|---|
| **A · Where they fail** (`A_*.jpg`) | Real distribution: 4,948 bad runs, first failure per quarter, x = years from each run's superintelligence, cool (lost control) stacked under warm (wars, nuclear use, seizures). The pen draws to the end of the takeoff, then "59% failed here" and "lost control: 57%" are held; on "slower failures" it runs on through the tail. | It is the simulation's own answer, line for line: when (the band), how (the cool mass), and the slow remainder. | A chart is the least novel option. "Years after superintelligence (each run's own)" is one idea too many for a 6 s read. |
| **B · Out of the loop** (`B_*.jpg`) | The mechanism: the lab's loop drawn as a control diagram (people approve → systems act on chips, code and money → report back). The systems' own inner loop speeds up from 1 to about 1,000,000 actions per human check. On "handed control" the approval is re-sourced from the people to a monitoring system. On "nobody could check" the report line thins to a dashed formality. | It is literally what handing over control is: the human is still drawn, but out of the loop (flash crash, grid AGC). | Illustrative (no numbers). It reads as a diagram or slide unless always alive. It rhymes with the P2-009 approval log, and the second sentence only gets a year counter. |
| **C · The seismogram** (`C_*.jpg`) — **new visual language** | The same real data as A, recorded by a two-pen chart recorder: paper at a constant speed, one stroke per quarter, stroke height = runs that first failed. Top pen cool: lost control. Bottom pen warm: wars, nuclear use, seizures. Running shares (of all 4,948 bad runs) count up beside the pens to about 57% / 43%. | At a constant paper speed the cool pen's quake falls exactly under "handed control to systems nobody could" (SI −1 y passes the pen at 5.6 s, SI +3 y at 7.3 s; the paper runs at 2.33 simulated years a second). The warm pen's steady murmur is "the slower failures build up over years", and its share climbs while you watch. An instrument that records what no one stopped is the scenario's own image. | Alternate up/down strokes are seismograph form, not data: the scale bar and caption must state that height = runs. Simulation traces are drawn solid (the house dash rule fights a pen trace), so the caption carries "simulation". Needs Geoff's taste call on a new motif in the last Part. |

**Recommendation: C, the seismogram.** It shows the real numbers in a form the film has never used, its timing does the work for free (quake on "handed control", murmur on "slower failures"), and it never goes backwards. Take A's two held payoffs ("59% of failures" over the takeoff band, "57%" lost control) into it, and add the +2.5 s hold so "the runs that went badly" is on screen. Keep B's control loop in reserve for L41 or P2 if Geoff wants the mechanism drawn somewhere.

## Open questions for Geoff
1. The +2.5 s hold before L135, so the sentence's first half is not under the card?
2. Pact numbers (film arm) under a line that says "racing labs": keep, or caption as "all runs that went badly"?
3. Is "years after superintelligence" OK as the axis, or use calendar years? (Calendar years blur the takeoff band, because each run's superintelligence date differs.)

## Reproduce
`python3 -I motion/scratch/p7_open/export_profile.py motion/scratch/p7_open/fail_profile.json` from the repo root (logic: Pact runs with `class_B_2040 == 'badly wrong'`, bin `first_bad_q_B_2040` quarter midpoint minus `si_year` into quarters from −3 to +13, counted by `first_bad_type_B_2040`; 102 runs failed earlier than −3 y). Mocks: `npx remotion bundle scratch/p7_open/index.ts` (empty `--public-dir`), then `remotion still` frames 35, 71 and 135 of `P7openA/B/C` at scale 0.5 with the PC's headless shell. The bundle was deleted afterwards.
