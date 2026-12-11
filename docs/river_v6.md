# Timeline River v06 (P3A, L65–L67; Geoff 11 Dec)

Geoff: "a little clunky … grappling with what I'm looking at for the first half … needs to carry really useful information … make the solved mark an obvious check … the 12,000–35,000 researcher-years is a very dull, hard-to-see bar graph."
Code: `motion/src/p3a/River.tsx` (Intro.tsx unchanged). Job: `render_queue/jobs/9b5_P3A_v06.sh` → `renders/P3/P3A_v06.mp4` (4,839 frames, same length). Stills: `review/options/river/v06/t_<Part s>.jpg` (960 px) + `sheet0-4.jpg`.

**What the viewer must get:** famous maths problems stayed open for generations (each line runs from the year it was posed to today), and since May 2026 AI has closed dozens of them at once: work that would have kept 100 mathematicians busy for 120 to 350 years.

| Part s | Words | On screen (v06) |
|---|---|---|
| 15.1–18.4 | "mathematics, where a proof can be checked without a laboratory" | still wide frame; ONE strand: Goldbach draws 1742 → today; "Goldbach conjecture / posed 1742 / open for N years" counts as it runs; ember figures where people made progress (key: "people who made progress"); "still open" + dashed run-on |
| 19.2–24.5 | "In November 2026 Levent Alpöge …" | "Nov 2026" today marker; caption "Levent Alpöge (Anthropic), with Claude" |
| 24.6 | "Riemann hypothesis" | Riemann springs at 1859: name, "posed 1859" |
| 28.8–30.5 | "prime numbers … number line" | number line 1–40 under it, primes stand up and are numbered (ends before the today line) |
| 31.0–33.1 | "had been open since 1859" | Riemann strand draws to today, "open for 167 years", figures for Hadamard/dlVP, Hardy, Selberg, Levinson, Conrey |
| 33.8–52 | proof, 17 M lines, "confirmed it within a day", 76,000 | push into the strand's end (v05 waterfall); a **big drawn mint ✓** lands on "day." beside "confirmed within a day" |
| 55.5 | "three hundred" | the two strands morph into the river and all others arrive; labels "Goldbach: still open, 284 years" / "Riemann: solved after 167 years" |
| 62.8–66 | "Since May 2026 … fallen" | each solved strand ends in a mint ✓ as it falls; "Hadwiger: solved after 83 years" |
| 67.5–72 | top 100, three decades | as v05 |
| 75.4–83 | "human mathematicians … 12,000 … 35,000 researcher-years" | crowd of 100 figures (People.tsx) at 1906; ember work band fills 1906 → today, "120 years"; on "thirty-five" the crowd moves back to 1676, dashed band, "350 years"; mint sliver "AI, since May 2026" |

Critiques: it1 → frame top-heavy, figures too small, crowd a red blob, "120 years to 350 years" awkward. it2 fixes: frame lowered, figures 42 px, crowd 5 × 20 at 32 px inside the band, dimension lines (constant text, no reflow), river labels fade in the crowd beat, number line shortened, "Nov 2026" moved above the strands.
Facts on screen beyond narration: years posed (Binder CSV), years open (arithmetic), progress years (source line; standard history). 12,000 = 100 × 120, 35,000 = 100 × 350 (source line).
