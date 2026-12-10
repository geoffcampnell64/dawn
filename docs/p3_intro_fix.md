# P3 intro fix: card → "mathematics" (P3A v05, 10 Dec)

Geoff: "In the intro of Part Three … there's no activity happening on the screen … too much dead screen time."
Code: `motion/src/p3a/Intro.tsx` (new), `River.tsx` (sweep), `P3A.tsx` (sequence). Job `render_queue/jobs/98a_P3A_v05.sh` → `renders/P3/P3A_v05.mp4` (same 4,839 frames).
Stills: `review/options/p3_intro/` (half size, 960 px; `fNNNN` = P3A frame, 24 fps).

## Narration (Part time = L65 start 5.773 + word time, vo/P3/L65.words.json)
| Phrase | Part time (s) |
|---|---|
| "By 2030" | 5.77–6.81 |
| "machines do far more thinking work" | 7.05–8.97 |
| "than all the people on Earth combined," | 9.09–11.37 |
| "and science is where that shows first." | 11.49–13.85 |
| "It has already started in mathematics," | 13.89–15.85 |
| "where a proof can be checked without a laboratory." | 15.89–18.81 |
| "In November 2026 Levent Alpöge …" | 18.89– |

## Before (P3A v04, frames every 1 s, `before_sheet_v04_3-20s.jpg`, `before_t*s_v04.jpg`)
| Time (s) | On screen | Words |
|---|---|---|
| 3–4 | Part card "The Mind", heat Earth | "Part Three. The Mind." |
| 5 | card cool-down, true-colour Earth dissolving | (breath), "By" |
| 6–14 | two unlabelled white hairlines (Goldbach, Waring threads) on black, very slow drift | "By 2030 machines … combined, and science … shows first. It has already started in" |
| 15 | title "Open problems in mathematics", Goldbach 1742 / Waring 1770, axis years fade in | "mathematics" |
| 16–18 | same frame, slow drift; a third thread edges in at the right at 17 | "where a proof can be checked without a laboratory" |
| 19 | Alpöge caption | "In November 2026 Levent Alpöge" |

**Nothing new for about 9 s (6.0 → 15.0)**, then one change, then **about 3 s more (15.8 → 18.9)**: ~12 s of a 13 s stretch with no meaningful change. Both phrases before "mathematics" had no picture of their own.

## After (P3A v05)
| Time (s) | Phrase | On screen (still) |
|---|---|---|
| 5.0–6.0 | "By" | card cool-down dissolves straight into the new beat (no black) |
| 6.0 | "2030" | "2030" lands top-left (`after_f0154`) |
| 7.05 | "machines" | mint lines flow in from the left, the band widening from its centre; "machines" label (`f0180`) |
| 8.5 | "far more thinking work" | band complete: 225 lines; "thinking work done in a year · 1 line = 1 trillion hours" (`f0214`) |
| 9.3–10.3 | "than all the people on Earth" | ember filaments from all over the lower frame flow in; "all the people on Earth" (`f0238`) |
| 10.65 | "combined" | the filaments merge into 2 ember lines; "combined"; held to 11.6 (`f0269`) |
| 11.6 | "science is where that shows first" | real time-lapse: Roque de los Muchachos Observatory, La Palma, the cloud sea moving at sunset; slow push (`f0298`, `f0326`, `f0348`) |
| 14.8–15.15 | "…started in mathematics" | dissolve to the River; on "mathematics" the title, the axis and Goldbach's spring appear and the thread draws itself (`f0367`, `f0382`) |
| 15.9–18.6 | "where a proof can be checked without a laboratory" | Waring's problem springs (16.3), both thread heads run on across the frame, the next springs enter at the right (`f0391` → `f0468`) |
| 18.9 | "In November 2026 Levent Alpöge" | unchanged from v04 |

Longest stretch with nothing new is now about 1 s (6.0 → 7.05, "2030" alone).

## The first-sentence options (prop `intro` on P3A, default `INTRO_VARIANT` in Intro.tsx)
| Option | Picture | Verdict |
|---|---|---|
| **A `lines` (default)** | 1 line = 1 trillion hours of thinking work a year, one linear scale: machines 225 mint lines (a band 585 px tall, flowing), people 2 ember lines that form from filaments on "combined". `after_f0154…0269_optA_lines.jpg` | **Picked.** The size gap reads at a glance (a band vs a thread), it is alive (particles flow on every line), new to the film (no cubes, grids or webs), and its flowing lines hand over to the River's threads. |
| B `count` | Two live counters of hours of thinking work since "2030" at true 2030 rates (7.1 million vs 67,000 hours a second) with tapes on one linear scale. `optB_count_f*.jpg` | Clear but flat (text + bars), "since 2030 was said" needs explaining, and bars are already overused in P3B. |

Numbers: `motion/src/data/labour.json` 2030 (wargame v5, yearly rates at 1 Jan 2030, the same run as the cubes): machine thinking 224.6, human thinking 2.112 trillion hours a year (cubeNumbers.ts: "about 200" vs 2 cubes). Source line (18 px) states both. No narrated number is contradicted; none is put on screen in big type.

## Footage
`motion/public/p3a/clips/observatory_lapalma.mp4` from Pixabay video 29342 by Pentapfel (Pixabay Content License; tags checked: no AI tag, id < 200000, real time-lapse), 3840 → 1920, 2.0–7.0 s, light contrast/black crush/grain. Credited in `assets/broll/CREDITS.txt`. Not the L69 lab clip (the novelty audit's reuse rule).

## River change (River.tsx v06)
The River no longer sits on screen from the card exit; it dissolves in 0.25 s before "mathematics". A sweep year (`sweepYear`) draws the threads from their springs: 1735 on "mathematics", running steadily to the end of "laboratory" onto a front that stays 25 years past the camera's right edge (running max: never backwards), so off-screen threads are complete before the camera reaches them. Goldbach / Waring labels appear as the sweep passes their spring. Everything after "Levent" is unchanged (camera keys, cues, falls, chart).
Later River check (Riemann f600, pull-out f830, 300 problems f1350): unchanged, river complete: `after_check_f0600_f0830_f1350.jpg`.
