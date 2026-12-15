# Simulated audience panel, round 2, arm B

Simulated test, not real audience data. Input: `panel_r2_input.md` only (blind to prior rounds and scores). Run on 2026-12-15.

## Method
- 6 personas x 4 mock phone feeds = 24 feeds. Each feed: 8 cards in random order (seeded shuffle), 2 of our packages plus 6 real videos drawn from the 10 below.
- Each persona sees each of our 8 packages exactly once. Packages that share a thumbnail image were never paired in the same feed.
- In character: first and second tap across all 8 cards, plus a tap probability (0-100) and a one-line expectation for each of our 2 cards.
- Out of character: promise match 0-10 against the real video. Final score = mean tap % x promise match / 10.
- Our cards are from a small unknown channel with a 43:34 badge; the real videos carry their known channel names.

## Real competitor videos (from web search)
Titles, channels and dates come from web search (trackers such as rosetta.to and vidIQ, the 80,000 Hours/EA Forum posts, press coverage). I could not see any thumbnails, so every thumbnail line is a **guess** based on each channel's usual style.

| ID | Channel | Title | Date, approx. views | Thumbnail (guessed) |
|---|---|---|---|---|
| R1 | AI in Context (80,000 Hours) | We're Not Ready for Superintelligence | 2025, 10M+ | Guess: host's face beside a dark, glowing AI/data-centre image with a short red caption |
| R2 | AI in Context (80,000 Hours) | If Anyone Builds It, Everyone Dies | Mar 2026 | Guess: stark dark frame, the book's title idea in large type, ominous red glow |
| R3 | Kurzgesagt | AI Slop Is Killing Our Channel | Oct 2025 | Guess: flat-vector Kurzgesagt bird surrounded by a flood of garish, melting AI images |
| R4 | Veritasium | The Ridiculous Engineering Of The World's Most Important Machine | Dec 2025, 11M in a week | Guess: Derek in a cleanroom next to a huge EUV lithography machine, purple light |
| R5 | The Diary of a CEO | Godfather of AI: I Tried to Warn Them, But We've Already Lost Control! Geoffrey Hinton | Jun 2025 | Guess: Hinton close-up, serious face, bold yellow-white quote text |
| R6 | Species, Documenting AGI | POV: What You Would See During an AI Takeover | Oct 2025, ~2.4M | Guess: first-person city street with drones and red warning screens |
| R7 | ColdFusion | Replacing Humans with AI is Going Horribly Wrong | Sep 2025, ~1.8M | Guess: dark moody frame, robot at an office desk, red "X" or glitch |
| R8 | ColdFusion | How The Internet's Favourite AI Employee Went Rogue | Dec 2025, ~2.4M | Guess: smiling AI mascot or vending-machine agent with a cracked/glitch effect |
| R9 | Kurzgesagt | The Most Insane Megaproject You Never Heard About | Mar 2026 | Guess: bright vector megastructure in space, tiny figures for scale |
| R10 | Veritasium | The Most Dangerous Building In Manhattan | May 2025, 10M+ | Guess: Citicorp tower on stilts, red arrow and wind lines |

## Personas
1. ML engineer, 31, reads AI safety papers. 2. Grandparent, 66, tablet user. 3. Nursing student, 24. 4. Journalist, 39. 5. Gamer, 29, Kurzgesagt fan. 6. Factory supervisor, 52, worried about automation.

## Per-persona results
Card order is the order on the feed, top to bottom. Our packages in **bold**.

### Persona 1: ML engineer (31)
| Feed | Cards (order) | 1st tap | 2nd tap | Our card | Tap % | Reason (what they expect) |
|---|---|---|---|---|---|---|
| 1 | R1 R7 R3 R8 **C36** R10 R9 **N10** | R8 | R10 | C36 | 40 | A Monte Carlo forecast; curious about the model, wary that "the good one" is cherry-picked |
| | | | | N10 | 15 | Generic p(doom) explainer; nothing I have not read |
| 2 | R7 **N05** R4 R1 R9 **C11** R8 R3 | R4 | **C11** | C11 | 40 | A falsifiable timeline claim; want to see how "out-builds" is defined |
| | | | | N05 | 28 | Optimistic scenario from an unknown simulator; probably a vibe piece |
| 3 | R6 **N09** R8 R9 R7 R1 R4 **N06** | R4 | R8 | N09 | 18 | Clunky title; assumes AGI timing without saying where it came from |
| | | | | N06 | 32 | Moravec-style claim that robotics lags; "likely" according to whom? |
| 4 | R7 R5 R8 R4 **N01** R2 R3 **N03** | R2 | **N01** | N01 | 42 | "Simulated to 2040" plus a concrete 12-year gap; expect a quantitative scenario like AI 2027 |
| | | | | N03 | 30 | A good-case scenario, but no hint of method behind "I simulated" |

### Persona 2: grandparent (66, tablet)
| Feed | Cards (order) | 1st tap | 2nd tap | Our card | Tap % | Reason (what they expect) |
|---|---|---|---|---|---|---|
| 1 | R4 R7 R2 **C11** R5 R8 R6 **N06** | R5 | R4 | C11 | 15 | Sounds like computers will beat us; frightening |
| | | | | N06 | 20 | Pretty space picture, but brains and brawn of what? |
| 2 | R9 R7 R6 R8 R4 R3 **C36** **N05** | **C36** | R9 | C36 | 52 | A grandparent and child at sunrise; a hopeful film about the grandkids' future |
| | | | | N05 | 30 | The coin in the sky is pretty and "goes well" is reassuring; "simulated" is unclear |
| 3 | R4 R6 R7 **N01** R3 R5 **N10** R10 | R5 | R10 | N01 | 22 | Lovely bridge, but "brains before brawn" reads like a puzzle |
| | | | | N10 | 18 | A coin flip for humanity sounds like gambling with our future |
| 4 | R9 R3 **N03** R6 R4 **N09** R1 R2 | R9 | **N03** | N03 | 34 | Earth from space and "the good version" feel calm; hope for a gentle explanation |
| | | | | N09 | 14 | Can't parse the title; "out-thinks us" is unsettling |

### Persona 3: nursing student (24)
| Feed | Cards (order) | 1st tap | 2nd tap | Our card | Tap % | Reason (what they expect) |
|---|---|---|---|---|---|---|
| 1 | **C36** R3 R8 R5 R10 R1 R9 **N10** | R5 | R3 | C36 | 30 | Warm image; a feel-good AI future story, but 43 minutes is a lot between shifts |
| | | | | N10 | 22 | Sounds like a doom debate |
| 2 | R8 R9 R4 **N01** R6 R2 **N06** R7 | R7 | R9 | N01 | 26 | A timeline; "brawn" makes me think robots, not hospitals |
| | | | | N06 | 18 | Space robot arm; engineering, not for me |
| 3 | **N05** R2 R7 **C11** R9 R3 R10 R1 | R3 | R7 | N05 | 28 | A hopeful take; might save it for later |
| | | | | C11 | 22 | Another "AI beats humans" claim; will it say what happens to my job? |
| 4 | R6 R1 **N03** R8 **N09** R10 R2 R5 | R5 | R6 | N03 | 30 | "Good version" plus "struggles included" sounds balanced; hope medicine is in it |
| | | | | N09 | 15 | Confusing title |

### Persona 4: journalist (39)
| Feed | Cards (order) | 1st tap | 2nd tap | Our card | Tap % | Reason (what they expect) |
|---|---|---|---|---|---|---|
| 1 | R7 **N09** R9 R3 R8 R4 **C36** R2 | R8 | R2 | C36 | 38 | "Thousands of runs" is a hook; I'd check who ran them and how |
| | | | | N09 | 18 | Hedged and wordy; reads like an op-ed |
| 2 | R6 R3 **N01** R10 R5 R1 R8 **N10** | R8 | **N01** | N01 | 40 | A concrete, quotable claim (12 years) with a simulation behind it; a possible source |
| | | | | N10 | 32 | Strong headline, but coin-flip framing is overused; expect a risk explainer |
| 3 | R10 R7 R2 R6 R4 **N06** R9 **N05** | R2 | R7 | N06 | 34 | A clear forecast; "likely" signals some rigour |
| | | | | N05 | 30 | Honest framing ("either way"); a scenario piece |
| 4 | R4 R9 R6 R8 R1 **N03** **C11** R2 | R8 | **C11** | C11 | 40 | Crisp, headline-ready thesis; want the evidence for the gap |
| | | | | N03 | 24 | A hopeful personal project; less newsworthy |

### Persona 5: gamer, Kurzgesagt fan (29)
| Feed | Cards (order) | 1st tap | 2nd tap | Our card | Tap % | Reason (what they expect) |
|---|---|---|---|---|---|---|
| 1 | R2 R8 R3 R1 **N06** R10 R9 **N10** | R9 | R8 | N06 | 38 | A robot building a space telescope; a cinematic sci-fi forecast |
| | | | | N10 | 35 | Big-stakes framing, cool coin image; could be a talking head though |
| 2 | R1 **N09** R10 R8 R4 **N03** R7 R3 | R4 | **N03** | N03 | 50 | Orbital megastructure plus "I simulated": a Kurzgesagt or Stellaris-style future; "struggles included" means not fluff |
| | | | | N09 | 22 | Title too wordy to read on a phone |
| 3 | R10 R6 R7 **C11** **C36** R9 R2 R4 | R9 | **C36** | C36 | 50 | "Ran it thousands of times" is like running seeds in a strategy game; want the typical win |
| | | | | C11 | 36 | Cool thesis and epic bridge; worried it is a lecture |
| 4 | R10 R8 **N01** R9 R1 **N05** R5 R4 | R9 | **N01** | N01 | 44 | Sim to 2040 with a twist (brains before brawn); expect timeline visuals |
| | | | | N05 | 38 | Striking coin in the sky; an optimistic scenario |

### Persona 6: factory supervisor (52)
| Feed | Cards (order) | 1st tap | 2nd tap | Our card | Tap % | Reason (what they expect) |
|---|---|---|---|---|---|---|
| 1 | R10 **N01** R1 R8 **N06** R5 R6 R7 | R7 | **N01** | N01 | 42 | "Brawn" is my floor; want to know when robots reach factories |
| | | | | N06 | 36 | "What we build first": robots or chips? Maybe about factories |
| 2 | **C11** R4 R9 R2 R1 R8 R6 **N05** | **C11** | R8 | C11 | 48 | Tells me how long until machines out-build my crew; 12 years is a number I can plan with |
| | | | | N05 | 22 | Too abstract; "goes well" for whom? |
| 3 | R1 R10 R6 R8 **N03** **N10** R9 R4 | R8 | R10 | N03 | 20 | A space telescope; nothing about my job |
| | | | | N10 | 26 | Sounds like they are betting with our livelihoods; might watch to see the odds |
| 4 | **N09** R2 **C36** R9 R5 R3 R1 R4 | R5 | **C36** | C36 | 34 | Parent and kid over a valley being built: what future is my kid getting? |
| | | | | N09 | 22 | "Out-thinks us" and "go right" might be about jobs, but hard to tell |

## Promise match (out of character)
| ID | Match | Why |
|---|---|---|
| N01 | 8 | Simulation, 2040, 12-year thinking/physical gap and "if it goes well" all match; misses the coin-flip risk and the call to act |
| N03 | 8 | "Good version" and "struggles included" match the one good run; telescope image is a real chapter; no hint of the risk framing or the gap |
| N05 | 9 | "Either way" plus "the way it goes well" plus the coin "still in the air" is nearly the film's arc, including its ending |
| N10 | 7 | Coin flip and 15 years match, but the title promises a debate about the odds, while the film is one good run; the simulation goes unmentioned |
| N09 | 7 | The 12 years after out-thinking (2028 to 2040) and "go right" match; "what it took" fits; misses the simulation and the takeoff struggle |
| N06 | 6 | The brains-before-brawn claim is in the film, but the title sells a forecast argument; the film is mostly a hopeful narrative across many fields |
| C36 | 9 | "Thousands of times", "the good one", "typical win" and the coin match closely; "the good one" could read as cherry-picked, which "typical" corrects |
| C11 | 6 | Same as N06: true claim, but it promises a thesis video, not the hopeful 2027-2040 story or the risk |

## Summary per package
| ID | Mean tap % | 1st picks | 2nd picks | Promise match | Final score |
|---|---|---|---|---|---|
| C36 | 40.7 | 1 | 2 | 9 | **36.6** |
| N01 | 36.0 | 0 | 4 | 8 | **28.8** |
| N05 | 29.3 | 0 | 0 | 9 | **26.4** |
| N03 | 31.3 | 0 | 2 | 8 | **25.1** |
| C11 | 33.5 | 1 | 2 | 6 | **20.1** |
| N06 | 29.7 | 0 | 0 | 6 | **17.8** |
| N10 | 24.7 | 0 | 0 | 7 | **17.3** |
| N09 | 18.2 | 0 | 0 | 7 | **12.7** |

Context: real videos took 22 of 24 first picks and 14 of 24 second picks. Most taps went to Veritasium, Kurzgesagt, ColdFusion's AI employee video, Diary of a CEO (Hinton) and AI in Context. Our packages won only when the feed lacked one of those for that persona.

## Most useful reasons for and against each package
**C36**
- For: "'Ran it thousands of times' is like running seeds in a strategy game; want the typical win" (gamer)
- For: "A grandparent and child at sunrise; a hopeful film about the grandkids' future" (grandparent; the only package to win a first tap from a non-specialist)
- For: "Parent and kid over a valley being built: what future is my kid getting?" (supervisor)
- Against: "Wary that 'the good one' is cherry-picked" (ML engineer)
- Against: "I'd check who ran them and how" (journalist; unknown channel needs credibility)
- Against: "43 minutes is a lot between shifts" (nursing student)

**N01**
- For: "'Simulated to 2040' plus a concrete 12-year gap; expect a quantitative scenario" (ML engineer)
- For: "'Brawn' is my floor; want to know when robots reach factories" (supervisor)
- For: "A concrete, quotable claim with a simulation behind it" (journalist)
- Against: "'Brains before brawn' reads like a puzzle" (grandparent)
- Against: "'Brawn' makes me think robots, not hospitals" (nursing student)
- Against: same bridge image as N09 and C11; the image alone does not say "AI"

**N05**
- For: "Honest framing ('either way'); a scenario piece" (journalist)
- For: "The coin in the sky is pretty and 'goes well' is reassuring" (grandparent)
- For: "Striking coin in the sky" (gamer)
- Against: "Optimistic scenario from an unknown simulator; probably a vibe piece" (ML engineer)
- Against: "Too abstract; 'goes well' for whom?" (supervisor)
- Against: no concrete hook (no number, no year), so it never won a tap against strong real videos

**N03**
- For: "Orbital megastructure plus 'I simulated'; 'struggles included' means not fluff" (gamer)
- For: "'Good version' plus 'struggles included' sounds balanced" (nursing student)
- For: "Earth from space and 'the good version' feel calm" (grandparent)
- Against: "A space telescope; nothing about my job" (supervisor)
- Against: "No hint of method behind 'I simulated'" (ML engineer)
- Against: "A hopeful personal project; less newsworthy" (journalist)

**C11**
- For: "How long until machines out-build my crew; 12 years is a number I can plan with" (supervisor; a first tap)
- For: "A falsifiable timeline claim" (ML engineer)
- For: "Crisp, headline-ready thesis" (journalist)
- Against: "Sounds like computers will beat us; frightening" (grandparent)
- Against: "Another 'AI beats humans' claim" (nursing student)
- Against: promises a thesis video, not the hopeful story the film tells (promise match 6)

**N06**
- For: "A robot building a space telescope; a cinematic sci-fi forecast" (gamer)
- For: "'Likely' signals some rigour" (journalist)
- For: "'What we build first': maybe about factories" (supervisor)
- Against: "Brains and brawn of what?" (grandparent)
- Against: "Space robot arm; engineering, not for me" (nursing student)
- Against: an orbit image paired with a robotics-lag claim reads as two different videos

**N10**
- For: "Might watch to see the odds" (supervisor)
- For: "Big-stakes framing, cool coin image" (gamer)
- For: "Strong headline" (journalist)
- Against: "Generic p(doom) explainer" (ML engineer)
- Against: "Sounds like gambling with our future" (grandparent)
- Against: "Sounds like a doom debate" (nursing student); it sits among AI in Context and Species doom titles and blends in

**N09**
- For: "Might be about jobs" (supervisor, weakly)
- For: "'What it took' hints at a story told from the future" (out of character)
- For: the bridge image is calm and distinct from the red/black doom thumbnails around it
- Against: "Can't parse the title" (grandparent, nursing student)
- Against: "Title too wordy to read on a phone" (gamer)
- Against: "Hedged and wordy; reads like an op-ed" (journalist)

## Caveats
- Simulated personas, one rater: treat the numbers as directional, not significant. The differences between N05, N03 and N01 are within noise.
- Real-video thumbnails are guessed; view counts are third-party snapshots.
