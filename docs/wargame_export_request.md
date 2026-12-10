# Request to the wargame Claude (paste everything below the line)

---

I'm making a documentary, "Dawn of the Superintelligence Era", built on the wargame simulation you ran with me: about 4,000 runs per arm, with the policy package (the Pact, "ACT") and without it (racing, "NOACT"), quarterly from 2027 to 2040, nine pass/fail tests per run, plus about 21 summary series (AI power, compute, engineer-equivalents, emissions, CO2, deaths averted, industry share, odds, and others).

The film's numbers now need to be exactly consistent, so I need **everything required to (a) inspect every run and (b) re-run the simulation ourselves**. Please produce the following as downloadable files (code and data files, zipped if you can), with exact file names. Don't summarise: give the full material.

## 1. The model, fully specified (so we can re-run it)
- **Code:** the complete simulation code (all files), runnable as is, with the language and version and any dependencies.
- **Parameters:** every parameter with its value, distribution, units, source or justification, and which ones vary per run.
- **Randomness and arms:** how randomness is drawn (seed handling), and how the two arms differ (exactly which levers the Pact changes, and when).
- **Time step and horizon:** the time step, the start state at 2027 Q1, and the horizon. Can it run past 2040 (e.g. to 2045)?
- **Instructions:** step-by-step instructions to reproduce the exact original 4,000-run results, then a new run of N runs per arm with given seeds.

## 2. The nine tests, defined
For each test: its name, the exact rule and threshold, when it is checked (each quarter, or at 2040 only), and whether a failure is **recoverable** (the world can still go well later) or **irreversible**.

## 3. Per-run outcome table (both arms, every run)
One CSV row per run, with these columns:
- seed, arm
- pass/fail for each of the nine tests
- the first quarter each test failed (blank if never)
- overall "goes well" (all nine passed)
- the cause of the first irreversible failure, if any
- flags, each with the first quarter it occurred:
  - **loss of control:** split into hostile takeover vs "benevolent" takeover ("for our own good")
  - **warning shots:** caught vs uncaught
  - **misuse:** deaths and dollar damage, as numbers, so we can set thresholds ourselves
  - **great-power war:** nuclear and non-nuclear separately
  - **power seizure:** an AI-enabled seizure of power by a person, company or state
  - **moratorium:** any pause or moratorium, and periods of high public concern
  - **financial crisis**
  - **dividend:** the quarter the citizens' dividend starts, if it does
- the 2040 values of the main series (compute, AI power, engineer-equivalents, net emissions, carbon removal, CO2 ppm, deaths averted, heavy industry on new processes)

## 4. Per-run time series (both arms)
For every run, the quarterly values 2027–2040 of every series in the model (long format: seed, arm, quarter, series, value), compressed. Label any series units clearly, especially:
- thinking-work hours for people and machines
- physical-work hours for people and robots
- robot fleet size
- whether each yearly value is a start-of-year rate or a yearly total

## 5. The aggregates already used in the film
Show how each of these was computed, so we can recompute it from the tables:
- **Outcome counts:** 701 of 4,000 (ACT) and 263 of 4,000 (NOACT) going well. The failure rate per test (e.g. 45.5% moratorium or public concern, 28.0% financial crisis, 20.2% no dividend by 2035).
- **L41's figure:** the racing runs that "failed at this point nearly half the time" (45.2%).
- **"Typical good run":** the medoid run (how it was chosen, and its seed).
- **The "odds" series:** what it means.
- **Medoid-based numbers we use:**
  - thinking crossover "late 2028"
  - physical crossover "around 2041"
  - 120 cube-units of machine thinking work by 2030
  - 108,000 by 2040
  - 15 TW electricity by 2040
  - about 2,000× compute
  - 450 ppm peak
  - 4.5 Gt removal
  - 37 million deaths averted

## 6. Anything else needed to reproduce or to understand the model's limits
Known simplifications, untested assumptions, and anything you would change if re-running.

## Format and delivery
- Plain CSV (gzip is fine), a README describing every column, and the code as files.
- If you can't attach files, print each file in full, one after another, each headed by its exact file name, so it can be saved as is.
- I'll put everything in my project under `data/wargame/`.
