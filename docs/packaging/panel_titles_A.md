# Simulated audience panel A: tech-savvy viewers

Arm A of a blind title test: a mock home-feed panel of 5 tech-savvy personas. Input: `panel_titles_input.md` only. No other packaging file was read.

## Method
- 5 personas x 3 mock feeds = 15 feeds. Each feed has 10 cards in random order (seeded shuffle): 4 of our 12 titles and 6 of the 10 real titles below. Each persona sees each of our titles exactly once. The grouping of our titles changes per persona, so each title faces different competitors.
- Our cards show a small unknown channel and the shared thumbnail image with that title's 2-4 words of text. Real cards show their real channel.
- In character, each persona picks a first and a second click from all 10 cards, then gives each of our 4 cards a click probability (0-100) with one reason.
- All real titles are treated as unwatched, even the older ones, so they compete at full strength.
- Out of character: a promise-match score (0-10) and a misleading-risk flag for each title, judged against the video described in the input file.

## Real competitor titles (2025-2026, from web search)
| ID | Channel | Title | Date |
|---|---|---|---|
| R1 | AI In Context | We're Not Ready for Superintelligence | Jul 2025 |
| R2 | Kurzgesagt - In a Nutshell | AI Slop Is Killing Our Channel | Oct 2025 |
| R3 | Veritasium | AlphaFold - The Most Useful Thing AI Has Ever Done | Feb 2025 |
| R4 | ColdFusion | Replacing Humans with AI is Going Horribly Wrong | Sep 2025 |
| R5 | ColdFusion | Builder.ai - The Greatest AI Scam in History | Jul 2025 |
| R6 | Matthew Berman | Sam Altman reveals exact date of intelligence explosion | Oct 2025 |
| R7 | AI Explained | What the Freakiness of 2025 in AI Tells Us About 2026 | Nov 2025 |
| R8 | Two Minute Papers | NVIDIA's New AI Broke My Brain | Apr 2026 |
| R9 | Matthew Berman | OpenAI CEO: "no turning back, AGI is near" | Jul 2025 |
| R10 | AI Explained | When Will AI Models Blackmail You, and Why? | Aug 2025 |

Sources: 80000hours.org/video (AI In Context), thetvdb.com (Kurzgesagt and ColdFusion 2025 seasons), rosetta.to (Veritasium, Matthew Berman, AI Explained), ai-tldr.dev (Two Minute Papers). Titles and dates come from these aggregators and were not checked on YouTube itself. Searches found no 2025-2026 AI title from Vox, Johnny Harris, CNBC or Bloomberg. The Bloomberg Originals video "The Dangerous Race for AI 'Superintelligence'" is from 2024, so it was left out.

## Personas
1. **P1 Software engineer, 27.** Follows AI news every day and is tired of hype. Trusts AI Explained, Two Minute Papers and ColdFusion. Skips all-caps "AGI is near" titles.
2. **P2 ML researcher, 34.** Skeptical of both doom and boosterism. Wants method and evidence, and rolls their eyes at confident dated predictions.
3. **P3 CS student, 19.** Watches long video essays at night. Open to big cinematic ideas, and likes the "I simulated X" genre.
4. **P4 Startup founder, 45.** Wants practical implications: timelines, bottlenecks, business stories. Has no patience for abstract philosophy.
5. **P5 Effective-altruism-adjacent reader, 30.** Worried about AI risk. Knows p(doom) talk and 80,000 Hours content. Cares about alignment and governance.

## P1 Software engineer (tired of hype)
| Feed | Card order | 1st click | 2nd click |
|---|---|---|---|
| F1 | C03, C33, R9, R8, R2, C34, R1, R5, R10, C41 | R5 Builder.ai scam | R10 AI blackmail |
| F2 | C11, C28, R10, C15, R9, C25, R2, R1, R6, R5 | R5 Builder.ai scam | R10 AI blackmail |
| F3 | R7, R5, R6, C36, R2, R4, C21, C13, R9, C01 | R7 AI Explained 2025->2026 | R5 Builder.ai scam |

| Title | Feed | Click % | Reason (in character) |
|---|---|---|---|
| C03 | F1 | 12 | "Best case for superintelligence" from nobody reads as booster content. |
| C33 | F1 | 10 | A vague question with no hook. "For whom?" smells like a lecture. |
| C34 | F1 | 7 | A coin metaphor with no subject. I can't tell what it is about. |
| C41 | F1 | 18 | The dates are concrete, but "Still in the Air" tells me nothing. |
| C11 | F2 | 30 | A specific, testable claim. I want to know where "12 years" comes from. |
| C28 | F2 | 22 | "Realistic" and "struggles included" read as anti-hype, but it's a bit dry. |
| C15 | F2 | 20 | The design vs build bottleneck is interesting, but softer than C11. |
| C25 | F2 | 9 | A generic "good way" framing. Sounds like every optimism video. |
| C36 | F3 | 34 | Ran it how? Curious about the model, though it could be a gimmick. |
| C21 | F3 | 12 | Generic "if it goes right" framing. |
| C13 | F3 | 28 | The gap between thinking and building is a real idea, and the number is concrete. |
| C01 | F3 | 6 | "Dawn of the Superintelligence Era" is exactly the hype I skip. |

## P2 ML researcher (skeptical both ways)
| Feed | Card order | 1st click | 2nd click |
|---|---|---|---|
| F1 | R8, C41, R2, R7, C34, C13, C15, R1, R9, R4 | R7 AI Explained 2025->2026 | R4 Replacing humans going wrong |
| F2 | R2, C33, R8, C25, R5, R3, C36, R1, R6, C11 | R5 Builder.ai scam | R3 AlphaFold |
| F3 | C21, R1, R7, C01, R9, C03, R10, R6, R2, C28 | R7 AI Explained 2025->2026 | R10 AI blackmail |

| Title | Feed | Click % | Reason (in character) |
|---|---|---|---|
| C41 | F1 | 10 | Takes a 2027 superintelligence date as given. Another AI 2027 remix. |
| C34 | F1 | 8 | A rhetorical governance question with no evidence promised. |
| C13 | F1 | 22 | Moravec-style gap is a fair question. "Superintelligence by 2028" lowers trust. |
| C15 | F1 | 18 | Hedged framing I like better, but it's vague on substance. |
| C33 | F2 | 8 | Assumes "AI can design anything". Philosophy, not analysis. |
| C25 | F2 | 7 | "Either way / good way" reads as a feel-good essay. |
| C36 | F2 | 25 | I'd click to check the simulation's assumptions, maybe to critique it. |
| C11 | F2 | 15 | An overconfident dated prediction from an unknown channel. |
| C21 | F3 | 10 | "Goes right" with no mechanism. |
| C01 | F3 | 5 | A grand title and a coin-flip p(doom) frame. Both things I distrust. |
| C03 | F3 | 9 | "Best case" sounds like boosterism. |
| C28 | F3 | 24 | "Realistic" plus "struggles included" signals some honesty. My pick of ours. |

## P3 CS student (night video essays)
| Feed | Card order | 1st click | 2nd click |
|---|---|---|---|
| F1 | C21, R4, R9, R3, C41, R6, C25, C33, R7, R8 | R3 AlphaFold | R4 Replacing humans going wrong |
| F2 | R1, C36, R3, R4, R6, R2, C03, C13, R9, C11 | R2 Kurzgesagt AI slop | **C36** |
| F3 | C15, C28, R9, R6, R1, R5, C34, R4, C01, R7 | R5 Builder.ai scam | R1 We're not ready |

| Title | Feed | Click % | Reason (in character) |
|---|---|---|---|
| C21 | F1 | 30 | A 15-year future essay is my kind of night watch, but the title is plain. |
| C41 | F1 | 32 | The 2027-2040 range feels like a story with chapters. I like timelines. |
| C25 | F1 | 28 | Optimistic and essay-like, though I'd prefer something more specific. |
| C33 | F1 | 20 | An interesting question, but abstract. |
| C36 | F2 | 55 | "I ran it thousands of times" is the exact genre I binge. |
| C03 | F2 | 22 | The coin flip is cool, but "best case" sounds like a pitch. |
| C13 | F2 | 35 | A specific number and a weird claim make me curious. |
| C11 | F2 | 38 | A punchy, bold claim. Would click if I didn't have Kurzgesagt to watch. |
| C15 | F3 | 25 | A nice idea, but less of a hook than "12 years". |
| C28 | F3 | 20 | Sounds responsible but a bit like homework. |
| C34 | F3 | 15 | Sounds like politics. |
| C01 | F3 | 30 | Cinematic and grand. At 1am, the "Dawn of an era" vibe works on me. |

## P4 Startup founder (practical)
| Feed | Card order | 1st click | 2nd click |
|---|---|---|---|
| F1 | R1, R7, C01, R6, R9, R10, C11, C03, C13, R2 | R6 Altman intelligence explosion date | R7 AI Explained 2025->2026 |
| F2 | C28, R4, C41, R5, R1, R6, R9, C25, C33, R3 | R5 Builder.ai scam | R4 Replacing humans going wrong |
| F3 | C34, R9, C15, R1, C36, C21, R6, R4, R8, R10 | R4 Replacing humans going wrong | **C15** |

| Title | Feed | Click % | Reason (in character) |
|---|---|---|---|
| C01 | F1 | 6 | Grand and abstract. Nothing I can act on. |
| C11 | F1 | 30 | When knowledge work vs physical work automates is a planning question I have. |
| C03 | F1 | 8 | "Best case" is too abstract for me. |
| C13 | F1 | 26 | The gap matters for where to build, but "superintelligence" makes it feel speculative. |
| C28 | F2 | 14 | Fine, but no angle for my business. |
| C41 | F2 | 15 | A timeline is useful, but the title doesn't say what happens. |
| C25 | F2 | 6 | Generic optimism. |
| C33 | F2 | 20 | "What do we build first" hooks me. "And for whom?" sounds preachy. |
| C34 | F3 | 8 | A policy talk. Pass. |
| C15 | F3 | 32 | A bottleneck in building is an investable thesis. Worth a look. |
| C36 | F3 | 24 | Curious about the simulation, but 43 minutes from an unknown channel is a lot. |
| C21 | F3 | 12 | Vague. |

## P5 EA-adjacent (worried about risk)
| Feed | Card order | 1st click | 2nd click |
|---|---|---|---|
| F1 | R7, C41, C11, C21, R9, R3, R5, R2, C28, R6 | R7 AI Explained 2025->2026 | **C28** |
| F2 | C15, R1, R9, C33, R10, R6, R7, C13, R2, C34 | R10 AI blackmail | R1 We're not ready |
| F3 | R8, C01, R4, R3, R5, C36, R6, R10, C25, C03 | R10 AI blackmail | **C36** |

| Title | Feed | Click % | Reason (in character) |
|---|---|---|---|
| C41 | F1 | 22 | A scenario timeline like AI 2027. "Still in the air" fits, but it's vague. |
| C11 | F1 | 18 | Capabilities talk with no risk angle. |
| C21 | F1 | 28 | "It's not decided" speaks to me. I want to know what going right needs. |
| C28 | F1 | 32 | A best case that admits struggles. I want to see what it took. |
| C15 | F2 | 14 | Capabilities framing, not my concern. |
| C33 | F2 | 12 | Vague. |
| C13 | F2 | 16 | Robotics timing matters less to me than alignment. |
| C34 | F2 | 38 | A governance question plus the coin flip: who decides is my question. |
| C01 | F3 | 30 | "Coin flip" is the p(doom) people I read. A bit grandiose. |
| C36 | F3 | 45 | Many runs plus the good one is forecasting-style. I want the distribution. |
| C25 | F3 | 22 | "What it took" is good, but the main line is generic. |
| C03 | F3 | 26 | The coin flip draws me in, but "best case" may downplay the risk. |

## Summary per title
Picks count across all 15 feeds. Each title appeared in 5 feeds, one per persona.

| Title | Mean click % | 1st picks | 2nd picks | Promise match (0-10) | Misleading risk |
|---|---|---|---|---|---|
| C36 I Ran Our AI Future Thousands of Times. Here's the Good One. | 36.6 | 0 | 2 | 7 | Low-medium |
| C11 AI Will Out-Think Us 12 Years Before It Out-Builds Us | 26.2 | 0 | 0 | 5 | Medium |
| C13 The 12-Year Gap Between Superintelligence and Robots | 25.4 | 0 | 0 | 5 | Medium |
| C28 The Realistic Best Case for Superintelligence | 22.4 | 0 | 1 | 9 | Low |
| C15 When AI Can Design Far More Than We Can Build | 21.8 | 0 | 1 | 6 | Low-medium |
| C41 Still in the Air: The Superintelligence Era, 2027-2040 | 19.4 | 0 | 0 | 8 | Low |
| C21 The Next 15 Years, If Superintelligence Goes Right | 18.4 | 0 | 0 | 8 | Low |
| C01 Humanity's Coin Flip: The Dawn of the Superintelligence Era | 15.4 | 0 | 0 | 7 | Low |
| C03 Humanity's Coin Flip: The Best Case for Superintelligence | 15.4 | 0 | 0 | 8 | Low |
| C34 Who Decides How the AI Coin Lands? | 15.2 | 0 | 0 | 4 | Medium |
| C25 Superintelligence Could Go Either Way. This Is the Good Way. | 14.4 | 0 | 0 | 8 | Low |
| C33 When AI Can Design Anything, What Do We Build First? | 14.0 | 0 | 0 | 4 | Medium |

## Promise match and misleading risk (out of character)
| Title | Match | Risk | Why |
|---|---|---|---|
| C36 | 7 | Low-medium | The simulation and its best run match the video. "I ran" claims the creator ran it, which is fine only if true. The thumbnail's "THE TYPICAL WIN" conflicts with "best case". |
| C11 | 5 | Medium | Promises a focused analytical explainer on one gap. The video is a broad 2027-2040 scenario. The input says "about a decade later", so check that "12 years" matches the video's numbers. |
| C13 | 5 | Medium | Same as C11. Viewers expect a robotics-lag analysis, not a tour of fusion, climate and probes. |
| C28 | 9 | Low | Almost a literal description of the film. |
| C15 | 6 | Low-medium | The gap frame is real but narrow. The thumbnail repeats the "12-year" number. |
| C41 | 8 | Low | The dates and the ending match. The title gives no hint of the hopeful tone. |
| C21 | 8 | Low | The span is about 13 years, close to "15". "Goes right" matches. |
| C01 | 7 | Low | The coin frame matches. The title doesn't signal the scenario or the best-case structure. |
| C03 | 8 | Low | Matches. "Best case" could undersell the struggles, but the video shows them. |
| C34 | 4 | Medium | Implies an essay on governance and power. The video is mostly a scenario, with a treaty and a call to action. |
| C25 | 8 | Low | Matches. "What it took" signals the struggles. |
| C33 | 4 | Medium | Implies a discussion of priorities and fair distribution. The video is a timeline scenario. |

## Takeaways for this arm
- With famous channels in the feed, none of our titles won a first pick. That is normal for an unknown channel facing these tech-savvy viewers.
- C36 leads clearly, by about 10 points, and is the only title to win more than one second pick. The simulation hook works across personas, even with skeptics who click to check the method.
- The "12-year gap" titles (C11, C13) come second on clicks, but their promise match is weak.
- C28 is the best balance of clicks and honesty. Skeptics and the EA persona both like "realistic" and "struggles included".
- Grand or vague titles (C01, C33, C34, C25) do worst with this panel. Hype-averse personas (P1, P2, P4) skip "Dawn of the Superintelligence Era" at once. C01 and C34 only do well with P5, and C01 also with P3.
- A possible hybrid to test: the C36 hook with C28's honesty, for example the simulation framing plus "struggles included".
