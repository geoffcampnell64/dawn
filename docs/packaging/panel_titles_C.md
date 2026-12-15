# Simulated audience panel: arm C (documentary and policy viewers)

Blind arm: only `panel_titles_input.md` was read. Simulated personas, not real viewers; treat as a directional signal only. Our cards are shown as from a small unknown channel; all 12 share one thumbnail image.

## Real comparison titles (2025-2026, gathered by web search)

| ID | Channel | Title | Date |
|---|---|---|---|
| R1 | AI in Context | We're Not Ready for Superintelligence | Jul 2025 |
| R2 | Johnny Harris | This Is How AI Is Rewriting the Rules of War | Jan 2025 |
| R3 | Kurzgesagt - In a Nutshell | AI Slop Is Killing Our Channel | Oct 2025 |
| R4 | Wendover Productions | How AI is Ruining the Electric Grid | Jun 2025 |
| R5 | PBS (It's Okay to Be Smart) | Why Everyone Is Wrong About AI's Environmental Impact | 2025 |
| R6 | PBS News (Horizons) | Why Communities Are Revolting Against Data Centers | Jun 2026 |
| R7 | Real Engineering | Geothermal Energy is Changing | 2025 |
| R8 | Bloomberg | How AI Will Change the Labor Market | Aug 2025 |
| R9 | Bloomberg | A $400 AI Bet That's a Wager on the Future of Work | May 2026 |
| R10 | Bloomberg Opinion | DeepSeek's Rare AI Warning | Nov 2025 |

Notes: dates for R1, R2, R5, R7 come from third-party listings; R1's exact title is from memory (the July 2025 AI in Context launch video on AI 2027 is confirmed by the 80,000 Hours post). Vox and The Economist 2025-2026 videos could not be confirmed by search, so Bloomberg fills three slots.

## Method

- 5 personas x 3 feeds. Each feed: 10 cards in seeded random order (seed 20261215): 4 of ours (each of our 12 appears exactly once per persona) + 6 random real titles.
- In character: first and second click (any card), plus a click probability 0-100 for each of our 4 cards.
- Out of character: promise match 0-10 against the real video description, and a misleading-risk flag.

## P1: 41-year-old policy analyst

**Feed 1** order: C03 C33 R9 R8 R2 C34 R1 R5 R10 C41. First click: R1 (AI in Context). Second click: R10 (Bloomberg Opinion).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C34 | Who Decides How the AI Coin Lands? / STILL IN THE AIR | 30 | Governance is my job; 'AI coin' is cute but the question is the right one |
| C03 | Humanity's Coin Flip: The Best Case for Superintelligence / IT CAN LAND WELL | 12 | 'Best case for' reads like advocacy for building it |
| C33 | When AI Can Design Anything, What Do We Build First? / AND FOR WHOM? | 18 | Fair distribution question, but no hook on what it argues |
| C41 | Still in the Air: The Superintelligence Era, 2027-2040 / IT CAN LAND WELL | 14 | Dates help; 'Still in the Air' tells me nothing |

**Feed 2** order: C11 C28 R10 C15 R9 C25 R2 R1 R6 R5. First click: R1 (AI in Context). Second click: R2 (Johnny Harris).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C11 | AI Will Out-Think Us 12 Years Before It Out-Builds Us / THE GAP | 22 | Specific, testable claim, but feels like a hot take |
| C28 | The Realistic Best Case for Superintelligence / STRUGGLES INCLUDED | 26 | 'Realistic' plus 'struggles included' signals seriousness |
| C15 | When AI Can Design Far More Than We Can Build / THE 12-YEAR GAP | 16 | Interesting framing, unclear who 'we' is |
| C25 | Superintelligence Could Go Either Way. This Is the Good Way. / WHAT IT TOOK | 20 | Clear setup, 'the good way' feels thin |

**Feed 3** order: R7 R5 R6 C36 R2 R4 C21 C13 R9 C01. First click: R6 (PBS News (Horizons)). Second click: R2 (Johnny Harris).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C36 | I Ran Our AI Future Thousands of Times. Here's the Good One. / THE TYPICAL WIN | 8 | 'I ran it thousands of times' from an unknown channel: who, with what model? |
| C21 | The Next 15 Years, If Superintelligence Goes Right / IT'S NOT DECIDED | 24 | Clear scope; 15 years is a real policy horizon |
| C13 | The 12-Year Gap Between Superintelligence and Robots / 2028 TO 2040 | 28 | Concrete timeline claim with years attached |
| C01 | Humanity's Coin Flip: The Dawn of the Superintelligence Era / STILL IN THE AIR | 7 | 'Dawn of the Era' is hype copy |

## P2: 33-year-old climate activist

**Feed 1** order: R8 C41 R2 R7 C34 C13 C15 R1 R9 R4. First click: R4 (Wendover Productions). Second click: R7 (Real Engineering).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C41 | Still in the Air: The Superintelligence Era, 2027-2040 / IT CAN LAND WELL | 8 | Nothing about climate or people in it |
| C34 | Who Decides How the AI Coin Lands? / STILL IN THE AIR | 22 | 'Who decides' is the power question I care about |
| C13 | The 12-Year Gap Between Superintelligence and Robots / 2028 TO 2040 | 10 | A robot timeline is not my issue |
| C15 | When AI Can Design Far More Than We Can Build / THE 12-YEAR GAP | 12 | 'What we can build' might touch energy, unclear |

**Feed 2** order: R2 C33 R8 C25 R5 R3 C36 R1 R6 C11. First click: R6 (PBS News (Horizons)). Second click: R5 (PBS (It's Okay to Be Smart)).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C33 | When AI Can Design Anything, What Do We Build First? / AND FOR WHOM? | 30 | 'AND FOR WHOM?' is the question I always ask |
| C25 | Superintelligence Could Go Either Way. This Is the Good Way. / WHAT IT TOOK | 9 | Techno-optimist vibe, skips the costs |
| C36 | I Ran Our AI Future Thousands of Times. Here's the Good One. / THE TYPICAL WIN | 6 | Tech-bro stunt framing |
| C11 | AI Will Out-Think Us 12 Years Before It Out-Builds Us / THE GAP | 8 | AI race hype, ignores who pays |

**Feed 3** order: C21 R1 R7 C01 R9 C03 R10 R6 R2 C28. First click: R6 (PBS News (Horizons)). Second click: R7 (Real Engineering).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C21 | The Next 15 Years, If Superintelligence Goes Right / IT'S NOT DECIDED | 10 | 'Goes right' for whom? |
| C01 | Humanity's Coin Flip: The Dawn of the Superintelligence Era / STILL IN THE AIR | 5 | Grandiose and empty |
| C03 | Humanity's Coin Flip: The Best Case for Superintelligence / IT CAN LAND WELL | 6 | Sounds like a pitch for the AI industry |
| C28 | The Realistic Best Case for Superintelligence / STRUGGLES INCLUDED | 12 | 'Struggles included' is at least a bit honest |

## P3: 57-year-old journalist

**Feed 1** order: C21 R4 R9 R3 C41 R6 C25 C33 R7 R8. First click: R6 (PBS News (Horizons)). Second click: R8 (Bloomberg).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C21 | The Next 15 Years, If Superintelligence Goes Right / IT'S NOT DECIDED | 18 | Clean, newsy framing, but who is this channel? |
| C41 | Still in the Air: The Superintelligence Era, 2027-2040 / IT CAN LAND WELL | 10 | A label, not a headline |
| C25 | Superintelligence Could Go Either Way. This Is the Good Way. / WHAT IT TOOK | 14 | Balanced setup, vague payoff |
| C33 | When AI Can Design Anything, What Do We Build First? / AND FOR WHOM? | 12 | Question headline with no news hook |

**Feed 2** order: R1 C36 R3 R4 R6 R2 C03 C13 R9 C11. First click: R2 (Johnny Harris). Second click: R3 (Kurzgesagt - In a Nutshell).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C36 | I Ran Our AI Future Thousands of Times. Here's the Good One. / THE TYPICAL WIN | 6 | First-person stunt claim; I would want the method first |
| C03 | Humanity's Coin Flip: The Best Case for Superintelligence / IT CAN LAND WELL | 9 | Ambiguous; reads like advocacy |
| C13 | The 12-Year Gap Between Superintelligence and Robots / 2028 TO 2040 | 20 | Specific numbers hook me; I would check the sourcing |
| C11 | AI Will Out-Think Us 12 Years Before It Out-Builds Us / THE GAP | 22 | Strong declarative headline, needs a named source |

**Feed 3** order: C15 C28 R9 R6 R1 R5 C34 R4 C01 R7. First click: R6 (PBS News (Horizons)). Second click: R1 (AI in Context).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C15 | When AI Can Design Far More Than We Can Build / THE 12-YEAR GAP | 14 | Intriguing but abstract |
| C28 | The Realistic Best Case for Superintelligence / STRUGGLES INCLUDED | 20 | 'Realistic' and 'struggles included' read honest |
| C34 | Who Decides How the AI Coin Lands? / STILL IN THE AIR | 24 | An accountability question, a journalist's question |
| C01 | Humanity's Coin Flip: The Dawn of the Superintelligence Era / STILL IN THE AIR | 5 | 'Dawn of the Era' is trailer copy |

## P4: 26-year-old economics grad student

**Feed 1** order: R1 R7 C01 R6 R9 R10 C11 C03 C13 R2. First click: R1 (AI in Context). Second click: C11 (ours).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C11 | AI Will Out-Think Us 12 Years Before It Out-Builds Us / THE GAP | 48 | Cognitive vs physical automation gap is exactly the labor question I study |
| C13 | The 12-Year Gap Between Superintelligence and Robots / 2028 TO 2040 | 40 | Same thesis; 'robots' less precise than 'out-builds' |
| C01 | Humanity's Coin Flip: The Dawn of the Superintelligence Era / STILL IN THE AIR | 10 | Generic grand title |
| C03 | Humanity's Coin Flip: The Best Case for Superintelligence / IT CAN LAND WELL | 15 | 'Best case' by what definition? |

**Feed 2** order: C28 R4 C41 R5 R1 R6 R9 C25 C33 R3. First click: R9 (Bloomberg). Second click: R4 (Wendover Productions).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C28 | The Realistic Best Case for Superintelligence / STRUGGLES INCLUDED | 22 | Realistic best case: which model, which assumptions? |
| C41 | Still in the Air: The Superintelligence Era, 2027-2040 / IT CAN LAND WELL | 18 | A dated horizon is nice, the rest is vague |
| C25 | Superintelligence Could Go Either Way. This Is the Good Way. / WHAT IT TOOK | 16 | Clear but feels like a pep talk |
| C33 | When AI Can Design Anything, What Do We Build First? / AND FOR WHOM? | 26 | 'What first, for whom' is an allocation question |

**Feed 3** order: C34 R9 C15 R1 C36 C21 R6 R4 R8 R10. First click: R1 (AI in Context). Second click: C36 (ours).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C34 | Who Decides How the AI Coin Lands? / STILL IN THE AIR | 18 | Political economy angle, but vague |
| C15 | When AI Can Design Far More Than We Can Build / THE 12-YEAR GAP | 34 | Design vs build is a bottleneck story, very econ |
| C36 | I Ran Our AI Future Thousands of Times. Here's the Good One. / THE TYPICAL WIN | 38 | A Monte Carlo of AI futures? I want to see the distribution |
| C21 | The Next 15 Years, If Superintelligence Goes Right / IT'S NOT DECIDED | 20 | Clear but risks generic utopia |

## P5: 48-year-old small-business owner (long essays on weekends)

**Feed 1** order: R7 C41 C11 C21 R9 R3 R5 R2 C28 R6. First click: R2 (Johnny Harris). Second click: R3 (Kurzgesagt - In a Nutshell).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C41 | Still in the Air: The Superintelligence Era, 2027-2040 / IT CAN LAND WELL | 10 | Sounds like a textbook chapter |
| C11 | AI Will Out-Think Us 12 Years Before It Out-Builds Us / THE GAP | 30 | Bold; makes me wonder when robots reach my trade |
| C21 | The Next 15 Years, If Superintelligence Goes Right / IT'S NOT DECIDED | 24 | I would watch it on a Sunday, but never heard of the channel |
| C28 | The Realistic Best Case for Superintelligence / STRUGGLES INCLUDED | 16 | Sensible but a bit dry |

**Feed 2** order: C15 R1 R9 C33 R10 R6 R7 C13 R2 C34. First click: R2 (Johnny Harris). Second click: R1 (AI in Context).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C15 | When AI Can Design Far More Than We Can Build / THE 12-YEAR GAP | 18 | Interesting, not sure what it is about |
| C33 | When AI Can Design Anything, What Do We Build First? / AND FOR WHOM? | 14 | Feels like a lecture question |
| C13 | The 12-Year Gap Between Superintelligence and Robots / 2028 TO 2040 | 26 | Robots on a timeline matters for my business |
| C34 | Who Decides How the AI Coin Lands? / STILL IN THE AIR | 12 | Politics talk, skip |

**Feed 3** order: R8 C01 R4 R3 R5 C36 R6 R10 C25 C03. First click: R4 (Wendover Productions). Second click: C36 (ours).

| ID | Title / thumbnail | Click % | Reason |
|---|---|---|---|
| C01 | Humanity's Coin Flip: The Dawn of the Superintelligence Era / STILL IN THE AIR | 14 | 'Coin flip' grabs me, 'Dawn of the Era' is movie-trailer |
| C36 | I Ran Our AI Future Thousands of Times. Here's the Good One. / THE TYPICAL WIN | 36 | Fun hook; I want to see the good version |
| C25 | Superintelligence Could Go Either Way. This Is the Good Way. / WHAT IT TOOK | 22 | 'Either way... the good way' sounds like a relief |
| C03 | Humanity's Coin Flip: The Best Case for Superintelligence / IT CAN LAND WELL | 12 | 'Best case for' sounds like a sales pitch |

## Summary per title (5 personas, 1 impression each)

| Rank | ID | Title | Thumbnail | Mean click % | Range | 1st picks | 2nd picks | Promise match | Misleading risk |
|---|---|---|---|---|---|---|---|---|---|
| 1 | C11 | AI Will Out-Think Us 12 Years Before It Out-Builds Us | THE GAP | 26.0 | 8-48 | 0 | 1 | 6 | Medium |
| 2 | C13 | The 12-Year Gap Between Superintelligence and Robots | 2028 TO 2040 | 24.8 | 10-40 | 0 | 0 | 6 | Medium |
| 3 | C34 | Who Decides How the AI Coin Lands? | STILL IN THE AIR | 21.2 | 12-30 | 0 | 0 | 4 | Medium-high |
| 4 | C33 | When AI Can Design Anything, What Do We Build First? | AND FOR WHOM? | 20.0 | 12-30 | 0 | 0 | 5 | Medium |
| 5 | C21 | The Next 15 Years, If Superintelligence Goes Right | IT'S NOT DECIDED | 19.2 | 10-24 | 0 | 0 | 9 | Low |
| 6 | C28 | The Realistic Best Case for Superintelligence | STRUGGLES INCLUDED | 19.2 | 12-26 | 0 | 0 | 9 | Low |
| 7 | C36 | I Ran Our AI Future Thousands of Times. Here's the Good One. | THE TYPICAL WIN | 18.8 | 6-38 | 0 | 2 | 7 | Medium |
| 8 | C15 | When AI Can Design Far More Than We Can Build | THE 12-YEAR GAP | 18.8 | 12-34 | 0 | 0 | 6 | Low-medium |
| 9 | C25 | Superintelligence Could Go Either Way. This Is the Good Way. | WHAT IT TOOK | 16.2 | 9-22 | 0 | 0 | 9 | Low |
| 10 | C41 | Still in the Air: The Superintelligence Era, 2027-2040 | IT CAN LAND WELL | 12.0 | 8-18 | 0 | 0 | 8 | Low |
| 11 | C03 | Humanity's Coin Flip: The Best Case for Superintelligence | IT CAN LAND WELL | 10.8 | 6-15 | 0 | 0 | 7 | Medium |
| 12 | C01 | Humanity's Coin Flip: The Dawn of the Superintelligence Era | STILL IN THE AIR | 8.2 | 5-14 | 0 | 0 | 7 | Low |

First picks overall (15 feeds): R6 5, R1 4, R2 3, R4 2, R9 1. Our titles took 0 of 15 first picks and 3 of 15 second picks.

## Promise match and misleading risk (out of character)

| ID | Promise match | Risk | Why |
|---|---|---|---|
| C33 | 5 | Medium | Promises a debate on priorities and distribution ('for whom'); the video is a chronological best-case run, distribution is not its spine |
| C01 | 7 | Low | Coin flip and 'era' match; vague rather than wrong |
| C03 | 7 | Medium | 'The Best Case for' can read as an argument in favour of building superintelligence, not a best-case scenario |
| C41 | 8 | Low | 2027-2040 and the open ending match exactly; thumbnail 'IT CAN LAND WELL' signals the hopeful run |
| C36 | 7 | Medium | 'I ran' implies the creator ran the simulation; 'the good one' (best case) conflicts with thumbnail 'THE TYPICAL WIN' |
| C21 | 9 | Low | Hopeful scenario to 2040 (about 13-14 years, close to 15); 'IT'S NOT DECIDED' matches the coin-in-the-air ending |
| C34 | 4 | Medium-high | Promises an analysis of power and governance; the video is a scenario with one treaty plus a call to use your voice |
| C13 | 6 | Medium | Gap is real but one strand of a broad film; '12-year' is more precise than 'about a decade' |
| C11 | 6 | Medium | States the gap as certain; the video says 'likely' and frames the outcome as a coin flip; narrower than the film |
| C25 | 9 | Low | Either-way framing plus the good run, 'WHAT IT TOOK' fits struggles and treaty |
| C28 | 9 | Low | Realistic best case, struggles included: near-literal description of the film |
| C15 | 6 | Low-medium | Design-vs-build gap is a theme, but the film covers treaty, medicine, climate, space too |

## Takeaways

- Against known channels, no title from an unknown channel won a first click; 'channel familiarity' dominated (AI in Context, PBS News, Johnny Harris, Wendover).
- The thinking-vs-physical-work gap titles (C11, C13, C15) were the most clickable for this audience: specific, consequential, testable. C11 scored highest but overstates certainty (promise 6).
- C36 split the panel: strong with the grad student and weekend viewer, near-zero with the analyst, journalist and activist (credibility of 'I ran'). Thumbnail 'THE TYPICAL WIN' contradicts 'the good one'.
- C28 and C21 are the best balance of click and honesty (promise 9); C25 likewise but weaker click.
- C34 drew policy and journalist interest but promises a governance analysis the film does not deliver (promise 4).
- 'Dawn of the ... Era' (C01), 'Best Case for' (C03) and label-style C41 underperformed: read as hype, advocacy, or a chapter heading.
