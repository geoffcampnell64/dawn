# Type options: expert panel and rendered specimens (12 Dec 2026)

**Question.** Should the film's three type voices change? The research (`docs/research_ai_visual_tells.md`) puts Inter, Inter Tight, JetBrains Mono, IBM Plex Mono and Space Grotesk in the "AI default" cluster, and the film's machine voice is IBM Plex Mono.

**Specimens.** `review/fonts/`, one sheet per option (current on the left, the option on the right). Each sheet has the same 5 frames plus a 2× detail row (the footage caption and the number shot's mono lines), so you can judge type at phone size. The frames are real renders of the film's own compositions with only `theme.ts`/`fonts.ts` changed. They were made in a separate git worktree, so the main tree was not touched. The raw frames are in `review/fonts/frames/`.

| # | Frame | Composition · frame | What it tests |
|---|---|---|---|
| 1 | Part card | P4 (`src/p4/entry.tsx`) · 40 | Narrator wide/light at 170 px, mono at 26 px over the heat Earth |
| 2 | Data chart | P4 · 2261 (P4-008, solar fleet) | Chart title, narrator annotations, mono axis ticks at 19–20 px |
| 3 | Big number | P4 · 4868 (P4-021, "4,500×" over the wafer) | Narrator numerals at 300 px with `tabular-nums`, mono lines at 18–26 px |
| 4 | Label over footage | P4 · 3307 (P4-013t, truck photo) | Narrator label 52 px, mono sub-line at 24 px on a photo |
| 5 | Archive quote | P7-HALDANE (`src/index.ts`) · 150 | Archive italic 68 px, mono citation 28 px |

Rendered at `--scale=0.5` (960×540), so 18–24 px mono comes out at 9–12 px, which is about what a phone shows.

---

## 1. What is on screen now (audit)

- **Voices** (`motion/src/lib/theme.ts`):
  - `F_NARRATOR` is Archivo Variable (wdth 62–125). It is used in 69 files.
  - `F_MACHINE` is IBM Plex Mono. It is used in 105 files, for whole caption sentences as well as numbers.
  - `F_ARCHIVE` is Newsreader Variable italic. It is used in 4 files.
- **Archivo and Newsreader are not the problem.** Neither is in the AI cluster. Archivo's default figures are already effectively tabular: its digit widths are 575–577 units.
- **IBM Plex Mono is in the cluster.** The pattern itself is also a tell: a mono typeface on every caption, source line and sub-label (research tell #2 and the "tiny mono telemetry" note under #8). The research's advice is "mono only for literal machine output".
- **The worst leftover is the very first text in the film.** The Wells quote in the cold open (`type/WellsEarth.tsx`, used by `open/OpeningFull.tsx`) is set in **Inter Tight Variable**, and the file imports `@fontsource-variable/inter-tight` itself. The Haldane card that closes the film is in Newsreader italic. So the film opens on the AI-default face, and its two bookend quotes don't match. This should be fixed whatever else is chosen.
- **Hard-coded families bypass the theme,** so a font swap would not reach them. The full list is in §8:
  - 5 places say `"IBM Plex Mono"` literally (P2B charts, the coin caption);
  - 5 places say `"Archivo Variable"` literally;
  - Section A's GoodCard loads Newsreader by itself.
- **`Inter` is installed system-wide on the render machine** (`/usr/share/fonts/opentype/inter`). The fallback in `F_NARRATOR = '"Archivo Variable", "Inter", sans-serif'` is therefore live: if Archivo ever failed to load, the frame would silently render in Inter instead of an obvious serif. Drop `"Inter"` and `"JetBrains Mono"` from the fallbacks.

## 2. The panel

- **Type designer (TD).** Cares about drawing quality, metrics, axes, figures and hinting, and about whether a face is used for what it was drawn for.
- **Director (DIR).** Cares about what the type *says* in the cut, whether it serves the narration and the sunrise arc, and whether it fights the footage.
- **Art director / style evaluator (AD).** Knows Kurzgesagt (rounded, house-drawn, consistent world), Vox (house fonts and on-twos collage), Bloomberg (terminal-derived palette, dense data), OWID (source on every chart, quiet sans), Neo, Real Engineering (blueprint and technical precision), and 2025–26 motion trends (wide grotesques, Didone italics, "dev mono" captions).
- **AI-tells critic (AI).** Has watched a lot of LLM-made explainers. Judges what a jaded viewer will pattern-match in the first 10 seconds.
- **Phone viewer (PH).** Watches on a 6-inch phone, sometimes on the bus. Doesn't know any font names.

## 3. The options

Every package below is on npm and every licence is **SIL OFL 1.1** (checked in each package's `package.json`). Width axes are as declared in the fontsource CSS. "Figures" means default digit widths, measured from the font files.

### Current: Archivo + IBM Plex Mono + Newsreader (baseline)
- **TD:** "Archivo at wdth 125 / wght 200 is a good choice for the Part cards. Plex Mono is a well-made face, but it is a corporate UI mono."
- **AI:** "The headline is fine. Every caption underneath it is in the font my LLM-made videos use. The Inter Tight Wells card in the opening seals it."
- **PH:** "Looks clean. The little grey typewriter lines are hard to read over the truck."

### D1 (default): Archivo + Chivo Mono + Newsreader, "the Omnibus pair"
Sheet: `review/fonts/D1_archivo_chivomono_newsreader.jpg`
- **What it says:** the same film with a quieter instrument panel. Chivo Mono comes from Omnibus-Type, who also drew Archivo. The narrator and machine voices are now siblings: same grotesque skeleton, one proportional and one monospaced.
- **TD:** "This is the most correct swap available. Chivo Mono has a 600-unit advance, exactly like Plex Mono, so every caption keeps its length and every layout holds. It has wght 100–900 and italics. The figures are tabular, with a plain zero."
- **DIR:** "On the cards I can barely see the change. That's the point: nothing to re-time and nothing to re-approve."
- **AD:** "It is coherent in the Vox sense: one house, two cuts. But it is still a mono caption under every label, so the look stays 'Bloomberg terminal' rather than 'documentary'."
- **AI:** "It's better, because nobody's eye is trained on Chivo Mono yet. But the *habit* of mono everywhere is the tell, not just the font. Call this a 60% fix."
- **PH:** "I can't tell the two apart. It's fine."
- **Legibility risk:** the same as today. Chivo Mono is a touch lighter than Plex at 400, so check the 18–19 px source lines on bright footage.
- **Width axis:** Archivo is kept.
- **Package:** `@fontsource-variable/chivo-mono`.
- **Size of change:** smallest. One package, 3 lines in `fonts.ts`, 1 string in `theme.ts`, no layout reflow.

### D2: Archivo + Atkinson Hyperlegible Mono + Source Serif 4, "legibility first"
Sheet: `review/fonts/D2_archivo_atkinsonmono_sourceserif.jpg`
- **What it says:** a film that cares whether you can read it. Atkinson Hyperlegible (Braille Institute) was designed so that 0/O, 1/l/I and 5/S can't be confused. The Mono cut came out in 2024.
- **TD:** "It has distinct letterforms and an open aperture, and the slashed-dot zero helps numbers. The advance is 632 units, about 5% wider than Plex, so long captions grow and one or two may need to wrap. Source Serif 4 italic is very well made, but at opsz 60 it is cooler and narrower than Newsreader. The archive voice loses some of its warmth."
- **DIR:** "The machine lines read best of all the mono options over the truck. I don't want to change the serif, though. The Haldane card was already right."
- **AD:** "It's a responsible choice, and it pairs nicely with OWID's 'source on every chart' ethic. The Atkinson letterforms have a little humanist quirk, which pulls the machine voice slightly warm. That works against the 'cool' rule."
- **AI:** "I've never seen it in a generated video. Accessibility fonts read as made by a person who thought about it."
- **PH:** "The small writing is the easiest to read so far."
- **Legibility risk:** low for type, medium for layout (+5% caption width).
- **Width axis:** Archivo is kept.
- **Packages:** `@fontsource-variable/atkinson-hyperlegible-mono`, `@fontsource-variable/source-serif-4`.
- **Size of change:** small to medium: 2 packages, and a caption-width QA pass.
- **Variant worth considering:** D2 with Newsreader kept.

### D3: Encode Sans + Red Hat Mono + Literata, "full refresh"
Sheet: `review/fonts/D3_encode_redhatmono_literata.jpg`
- **What it says:** a softer, more bookish film. All three faces change.
- **TD:** "Encode Sans has a real wdth axis (75–125) and tabular figures on `tnum`. Its 200 is much lighter than Archivo's 200, though. The 4,500× and the footage label go hairline-thin. Literata italic is lovely, more upright and more literary. Red Hat Mono is the friendliest mono here."
- **DIR:** "The Part card lost its monument. 'The Engine' now reads like a book chapter."
- **AD:** "It's competent and anonymous. Nobody would remember it. Kurzgesagt and Vox get recognised through their house type, and this has none."
- **AI:** "Not in the cluster, so it doesn't hurt. Red Hat Mono still does the mono-caption thing."
- **PH:** "The white words on the truck are thin, and the big number is harder to see."
- **Legibility risk:** **high** for the narrator over footage at the existing weights (200/300). To fix it you would have to raise weights in the components, which is outside a `theme.ts`-only change.
- **Width axis:** yes, Encode Sans wdth 75–125.
- **Packages:** `@fontsource-variable/encode-sans`, `@fontsource-variable/red-hat-mono`, `@fontsource-variable/literata`.
- **Size of change:** large: 3 voices, plus weight retuning across about 69 files.

### X1 (deep cut, favourite): Archivo + B612 + Old Standard TT, "cockpit and print"
Sheet: `review/fonts/X1_archivo_b612_oldstandard.jpg`
- **What it says:**
  - The machine speaks in the typeface **Airbus commissioned for its cockpit displays** (B612, Intactile/Airbus, 2012). It is literally a face made for a machine to show numbers to a human, under stress, on a screen.
  - The past speaks in a **19th–early-20th-century "modern" book and newspaper face** (Old Standard TT), the kind of type Wells 1902 and Haldane 1927 were actually printed in.
  - The narrator stays as it is.
- **TD:** "B612 is the interesting one. It's a *proportional* sans whose figures are **tabular by default**: every digit measures 1300 units, with no CSS feature needed. So the data voice keeps aligned, non-jittering numbers, but sentences set like a sans and not like code. It was drawn and tested for low-resolution displays, and you can see it in the detail row: the crispest small type of any option. It only comes in 400/700 (500 maps to 400, 600 to 700). Old Standard has one italic weight (400), so the Haldane card gets a little darker. That's period-correct."
- **DIR:** "This is the only option where the type itself tells the story. Machines get an instrument face and the past gets real print. The footage label finally sits *on* the picture instead of fizzing under it."
- **AD:** "This is the Real Engineering register: technical, engineered, credible. B612 at 24 px is closer to a Bloomberg data line than to a terminal printout. Old Standard needs restraint. One weight, italic only, on cards only."
- **AI:** "Strongest anti-tell of the eight. The mono-caption pattern is gone, but the numbers still feel machine-set. I've never seen B612 in generated content, and Old Standard reads as a scanned book, not a template."
- **PH:** "I could read the small grey line under 'electric long-haul trucks' without squinting. The quote looks like an old book. I like that."
- **Legibility risks:**
  - B612 is about 20% *narrower* than Plex on running text. Captions get shorter, which is safe, but anything aligned to mono character columns will shift. A visual QA pass over the P2B charts and the SimTag is enough.
  - Old Standard italic's hairlines are thin. Fine at 56–68 px; don't use it below about 36 px.
- **Width axis:** Archivo is kept.
- **Packages:** `@fontsource/b612`, `@fontsource/old-standard-tt`. Both are static (non-variable), and both are OFL.
- **Size of change:** medium: 2 packages and 2 strings, and no weight changes. One QA watch of each Part for caption reflow.
- **Low-risk variant:** take only B612, as the machine-voice swap, and keep Newsreader.

### X2 (deep cut): Anybody + Sono + Brygada 1918, "Etcetera"
Sheet: `review/fonts/X2_anybody_sono_brygada.jpg`
- **What it says:** warm, idiosyncratic, a little 1970s sci-fi paperback. Anybody and Sono are both by Tyler Finck (ETC), so the narrator and machine are related. Brygada 1918 is a revival of a 1918 Polish book face.
- **TD:** "Anybody's wdth runs 50–150, the widest range here, which is a real monumental mode. But its 'r' has a flag, its '×' is tiny (look at the 4,500× frame), and at 125 it sets much wider than Archivo. Sono is a lovely mono with a proportional axis. Brygada starts at weight 400, so the quote gets heavier."
- **DIR:** "Too much personality for a sober film. The type starts performing."
- **AD:** "It's the most 'designed' option. It would make a great title sequence and a tiring 46 minutes. It also breaks layouts: on the chart, 'three times as much in four years' collides with the curve."
- **AI:** "No AI association. But 'quirky variable font' is its own 2024 design-Twitter trope."
- **PH:** "The headline letters look a bit odd. The label on the truck runs off to the right."
- **Legibility risk:** **high** for layout. Narrator text is about 15–20% wider at wdth 125, so there are collisions and overflow; the 2× detail row shows the label clipping. The '×' glyph is undersized.
- **Width axis:** yes, Anybody wdth 50–150. You could set wdth about 110 instead, but that would mean changing the components.
- **Packages:** `@fontsource-variable/anybody`, `@fontsource-variable/sono`, `@fontsource-variable/brygada-1918`.
- **Size of change:** large: 3 voices plus layout fixes.

### X3 (deep cut): Science Gothic + B612 Mono + Newsreader, "wide gothic"
Sheet: `review/fonts/X3_sciencegothic_b612mono_newsreader.jpg`
- **What it says:** 1930s American engineering gothic (Science Gothic is a 2025 OFL revival in the Bank Gothic tradition, with wdth 50–200), plus the cockpit mono.
- **TD:** "It's a technically impressive 4-axis family. At wdth 125 it is already very extended. Its square-shouldered zeros make the most striking '4,500×' of the set."
- **DIR:** "The number shot is spectacular. The Part card is cold. This face is the machine, not the narrator, and the narrator is supposed to be the warm, human voice."
- **AD:** "Bank Gothic DNA is the typeface of sci-fi HUDs and game menus. In a film *about* superintelligence it tips into the 'future' cliché the research warns about (tell #5, in type form)."
- **AI:** "Sci-fi gothic on the titles reads as 'AI-themed template' even if the font itself is rare."
- **PH:** "Looks like a video game. The big number is cool."
- **Legibility risks:**
  - Wide narrator text overflows: the truck label clips in the detail row, and the chart subtitle crowds the source line.
  - B612 Mono is about 6% wider than Plex.
- **Width axis:** yes (50–200).
- **Packages:** `@fontsource-variable/science-gothic`, `@fontsource/b612-mono`.
- **Size of change:** large. It also breaks the human = warm rule for the narrator.
- **Salvage:** Science Gothic *only* for big-number shots, as a 4th voice. That isn't a theme-only change.

### X4 (deep cut): Zalando Sans + Azeret Mono + Bodoni Moda, "new grotesque, Didone past"
Sheet: `review/fonts/X4_zalando_azeretmono_bodonimoda.jpg`
- **What it says:** fashion-editorial polish. Zalando Sans (2025, OFL) is an elegant wide grotesque with no associations yet. Bodoni Moda is a high-contrast Didone italic.
- **TD:** "Zalando's wdth runs 75–125 and it draws well. But its `tnum` figures have a **slashed zero**, and Times sets `fontVariantNumeric: 'tabular-nums'`, so the hero shot renders as '4,5ØØ×' (see frame 3). Azeret Mono is about 8% wider than Plex. Bodoni Moda's hairlines disappear at phone scale."
- **DIR:** "A slashed zero in the biggest number of the film is a deal-breaker."
- **AD:** "Didone italic plus wide grotesque is *the* 2025 fashion and luxury-brand pairing. It's handsome, but it's on-trend and the trend will date."
- **AI:** "Bodoni-italic-quote over a dark gradient is what generated 'inspirational quote' reels look like now."
- **PH:** "The zeros in the big number look crossed out. The quote is thin."
- **Legibility risks:**
  - **High:** the slashed zero, and the Didone hairlines at 9–12 px effective.
  - Medium: Azeret's extra width.
- **Width axis:** yes (75–125).
- **Packages:** `@fontsource-variable/zalando-sans`, `@fontsource-variable/azeret-mono`, `@fontsource-variable/bodoni-moda`.
- **Size of change:** large. It also needs a component edit (drop `tnum` in Times) to save the hero shot.

### Considered and rejected (not rendered as trios)
- **Mona Sans / Hubot Sans** (wdth 75–125, beautiful): these are GitHub's brand faces and front Copilot marketing. In a film about AI, the critic calls that a direct tell. Their `tnum` zeros are slashed or barred, the same problem as X4.
- **Martian Mono:** about 25% wider than Plex, and a startup/dev-tool look.
- **DM Mono, Space Mono, Geist Mono, Fira Code, Commit Mono, Recursive:** the "dev mono" second-order defaults.
- **Fragment Mono:** design-studio trend.
- **Bricolage Grotesque, Instrument Sans:** no wide mode (wdth only up to 100). Bricolage is a 2024 landing-page trend.
- **Google Sans Flex:** Gemini's house face.
- **Instrument Serif, Fraunces, Playfair:** the "AI-startup serif" cluster of 2024–25.
- **Saira:** squarish and technical, so too cold for the narrator.

All of these are in `review/fonts/candidates_specimen_narrator_mono_serif.jpg`, alongside the chosen ones, at 22–24 px on a footage-like ramp.

## 4. The two smaller moves

**(a) Keep Archivo + Newsreader, swap only the mono.** This is the right *scope* for a film that is mid-render: the narrator and archive voices are not tells. Which mono:
- Chivo Mono (= D1) is a drop-in (same 600-unit advance) with zero reflow.
- Atkinson Hyperlegible Mono (D2's machine voice) is the most legible mono, at +5% width.
- B612 (X1's machine voice, proportional with tabular figures) fixes the *mono-everywhere* pattern as well as the font, at the cost of one reflow QA pass.

The panel splits:
- TD and DIR prefer Chivo Mono for zero risk.
- AI and PH prefer B612.
- AD would take B612 for captions and source lines, and is happy either way for axis ticks.

Verdict: do (a) with **Chivo Mono now** if the render schedule is tight. Do it with **B612** if one more QA pass is affordable.

**(b) Remove only the Inter/JetBrains leftovers.** This is necessary but not sufficient.
- It fixes the most visible tell: the Wells cold-open card in Inter Tight.
- It also fixes the hard-coded families that would silently ignore any later theme swap, and the live `"Inter"` fallback.
- It leaves Plex Mono, the cluster face, on about 105 files' worth of captions.

All panel members want (b) done whatever else is chosen. The critic: "(b) alone takes you from obviously-Claude to probably-Claude." Do (b) first: it is a prerequisite for every option, because otherwise P2B's charts and the coin caption stay in Plex.

## 5. Ranked recommendation

| Rank (merit) | Option | Narrator / machine / archive | De-AI effect | Phone legibility | Layout risk | Change size |
|---|---|---|---|---|---|---|
| 1 | **X1 Cockpit & print** | Archivo / **B612** / **Old Standard TT** | High (font and mono habit both go) | Best small type | Low–medium (captions get shorter; one QA pass) | Medium: 2 pkgs, 2 strings |
| 2 | **D1 Omnibus pair** | Archivo / **Chivo Mono** / Newsreader | Medium (font goes, habit stays) | Same as now | None (same advance) | Smallest: 1 pkg, 1 string |
| 3 | D2 Legibility first | Archivo / **Atkinson Hyperlegible Mono** / **Source Serif 4** | Medium–high | Very good | Medium (+5% caption width) | Small–medium |
| 4 | D3 Full refresh | **Encode Sans** / **Red Hat Mono** / **Literata** | Medium | Worse (thin narrator) | Medium | Large (weights) |
| 5 | X4 Zalando + Didone | **Zalando Sans** / **Azeret Mono** / **Bodoni Moda** | Medium (on-trend) | Poor (Ø, hairlines) | Medium–high | Large + component edit |
| 6 | X3 Wide gothic | **Science Gothic** / **B612 Mono** / Newsreader | Low (sci-fi cliché) | Good mono, overflowing narrator | High | Large |
| 7 | X2 Etcetera | **Anybody** / **Sono** / **Brygada 1918** | High, but its own trope | Fair | High (collisions) | Large |
| – | (b) leftovers only | unchanged | Low–medium | Same | None | Small: ~15 files, no new pkgs |
| – | (a) mono only | = D1 (Chivo), D2's mono, or X1's B612 | see D1/X1 | see D1/X1 | see D1/X1 | Small |

**Default pick: D1, Archivo + Chivo Mono + Newsreader (after (b)).** It removes the one cluster face from the whole film with zero layout risk, at a moment when most Parts are rendered and approved.
- Chivo Mono has exactly IBM Plex Mono's metrics (600/1000 advance, tabular figures, plain zero). Every caption, axis tick and source line keeps its length, line breaks and position. Nothing Geoff has signed off reflows.
- It comes from Archivo's own foundry, so the machine voice becomes a sibling of the narrator rather than an IBM corporate guest. Cool, engineered, and quiet next to warm Archivo.
- The cost is one package and one string, plus the leftover clean-up the film needs anyway. Then a re-render of the affected Parts with no new QA beyond a contact sheet.
- It does not fix the mono-on-every-caption habit; X1 does.

**Favourite deep cut: X1, Archivo + B612 + Old Standard TT.** It is the only option where the type carries the film's argument.
- **The machine voice.** It speaks in the face Airbus commissioned so a cockpit could show numbers to tired humans without error. It is proportional, so sentences read as sentences, but every digit is the same width by design, so tabular data and ticking counters still align. In the specimens it is the most readable small type over footage.
- **The past.** It speaks in the "modern" book and newspaper style that Wells's and Haldane's words were first printed in, so the two quote cards feel like found documents rather than template quote reels.
- **The narrator.** Archivo, wide and calm, stays as the human voice between them.
- **The tell.** It removes not just the cluster font but the mono-everywhere habit the research names.
- **The cost.** One reflow QA pass, since captions get about 20% shorter. Old Standard must stay on cards, at 36 px or more.

If that pass is affordable, X1 is the better film. **Middle path:** D1 now, then switch `F_MACHINE` to B612 in the next full-film re-render. It is a one-string change once (b) is done.

## 6. Exact code changes per option

All changes are in `motion/` only: `npm install` the packages, then edit `src/lib/fonts.ts` and `src/lib/theme.ts`. Do the clean-up in §8 first, so nothing is hard-coded to Plex, Archivo or Inter.

**`fonts.ts` template (after (b)):**

```ts
import '@fontsource-variable/archivo/standard.css';        // narrator (keep unless the option changes it)
import '@fontsource-variable/newsreader/opsz-italic.css';  // archive  (keep unless the option changes it)
import '@fontsource-variable/newsreader/opsz.css';         // GoodCard roman, once it uses F_ARCHIVE
/* + the option's imports below */
import {continueRender, delayRender} from 'remotion';

const handle = delayRender('fonts');
Promise.all([/* the option's load list below */].map((f) => document.fonts.load(f)))
  .then(() => continueRender(handle), () => continueRender(handle));
```

**`theme.ts`:**
- Delete `FONT_DISPLAY` and `FONT_MONO` (Inter / JetBrains) once ThinkingCrossover v01 is retired or repointed.
- Set the three strings as below. Keep generic fallbacks only, never `"Inter"` or `"JetBrains Mono"`.

| Option | `npm install` (in motion/) | `fonts.ts` imports (add) | load list | `theme.ts` |
|---|---|---|---|---|
| D1 | `@fontsource-variable/chivo-mono` | `'@fontsource-variable/chivo-mono/wght.css'` | `'300 32px "Archivo Variable"', '600 32px "Archivo Variable"', 'italic 300 32px "Newsreader Variable"', '400 32px "Chivo Mono Variable"', '500 32px "Chivo Mono Variable"'` | `F_MACHINE = '"Chivo Mono Variable", ui-monospace, monospace'` |
| D2 | `@fontsource-variable/atkinson-hyperlegible-mono @fontsource-variable/source-serif-4` | `'@fontsource-variable/atkinson-hyperlegible-mono/wght.css'`, `'@fontsource-variable/source-serif-4/opsz-italic.css'` (+ `opsz.css` for GoodCard) | Archivo ×2, `'italic 300 32px "Source Serif 4 Variable"'`, `'400 32px "Atkinson Hyperlegible Mono Variable"'` | `F_MACHINE = '"Atkinson Hyperlegible Mono Variable", ui-monospace, monospace'`; `F_ARCHIVE = '"Source Serif 4 Variable", Georgia, serif'` |
| D3 | `@fontsource-variable/encode-sans @fontsource-variable/red-hat-mono @fontsource-variable/literata` | `'@fontsource-variable/encode-sans/wdth.css'`, `'@fontsource-variable/red-hat-mono/wght.css'`, `'@fontsource-variable/literata/opsz-italic.css'` (drop Archivo, Newsreader) | `'300 32px "Encode Sans Variable"', '600 32px "Encode Sans Variable"', '400 32px "Red Hat Mono Variable"', 'italic 300 32px "Literata Variable"'` | `F_NARRATOR = '"Encode Sans Variable", sans-serif'`; `F_MACHINE = '"Red Hat Mono Variable", ui-monospace, monospace'`; `F_ARCHIVE = '"Literata Variable", Georgia, serif'` |
| X1 | `@fontsource/b612 @fontsource/old-standard-tt` | `'@fontsource/b612/400.css'`, `'@fontsource/b612/700.css'`, `'@fontsource/old-standard-tt/400-italic.css'` (+ `400.css` for GoodCard; drop Newsreader) | Archivo ×2, `'400 32px "B612"', '700 32px "B612"', 'italic 400 32px "Old Standard TT"'` | `F_MACHINE = '"B612", sans-serif'`; `F_ARCHIVE = '"Old Standard TT", Georgia, serif'` |
| X1-lite | `@fontsource/b612` | `'@fontsource/b612/400.css'`, `'@fontsource/b612/700.css'` | Archivo ×2, Newsreader, `'400 32px "B612"', '700 32px "B612"'` | `F_MACHINE = '"B612", sans-serif'` |
| X2 | `@fontsource-variable/anybody @fontsource-variable/sono @fontsource-variable/brygada-1918` | `'@fontsource-variable/anybody/wdth.css'`, `'@fontsource-variable/sono/wght.css'`, `'@fontsource-variable/brygada-1918/wght-italic.css'` | `'300 32px "Anybody Variable"', '600 32px "Anybody Variable"', '400 32px "Sono Variable"', 'italic 400 32px "Brygada 1918 Variable"'` | `F_NARRATOR = '"Anybody Variable", sans-serif'`; `F_MACHINE = '"Sono Variable", ui-monospace, monospace'`; `F_ARCHIVE = '"Brygada 1918 Variable", Georgia, serif'` |
| X3 | `@fontsource-variable/science-gothic @fontsource/b612-mono` | `'@fontsource-variable/science-gothic/wdth.css'`, `'@fontsource/b612-mono/400.css'`, `'@fontsource/b612-mono/700.css'` | `'300 32px "Science Gothic Variable"', '600 32px "Science Gothic Variable"', '400 32px "B612 Mono"'`, Newsreader | `F_NARRATOR = '"Science Gothic Variable", sans-serif'`; `F_MACHINE = '"B612 Mono", ui-monospace, monospace'` |
| X4 | `@fontsource-variable/zalando-sans @fontsource-variable/azeret-mono @fontsource-variable/bodoni-moda` | `'@fontsource-variable/zalando-sans/wdth.css'`, `'@fontsource-variable/azeret-mono/wght.css'`, `'@fontsource-variable/bodoni-moda/opsz-italic.css'` | `'300 32px "Zalando Sans Variable"', '600 32px "Zalando Sans Variable"', '400 32px "Azeret Mono Variable"', 'italic 400 32px "Bodoni Moda Variable"'` | `F_NARRATOR = '"Zalando Sans Variable", sans-serif'`; `F_MACHINE = '"Azeret Mono Variable", ui-monospace, monospace'`; `F_ARCHIVE = '"Bodoni Moda Variable", Georgia, serif'` + **component edit** in `p4/Chip.tsx` Times (drop `tabular-nums`) and in HeatFrames' `108,000` |

**Notes that apply to every option:**
- The variable packages' `wdth.css` / `wght.css` files carry the full wght range, so `fontWeight: 150–300` and `fontStretch: '112%'–'125%'` keep working.
- Static faces fall to the nearest weight: B612 has 400/700, and Old Standard italic has 400 only.
- `fontVariationSettings: '"opsz" 72'` on the quote cards is ignored by faces without opsz, and clamped to 60 by Source Serif 4.

**Then remove the unused packages:** `npm uninstall @fontsource/ibm-plex-mono` (unless the option keeps it), `@fontsource/inter`, `@fontsource/inter-tight`, `@fontsource-variable/inter-tight`, `@fontsource/jetbrains-mono`, and `@fontsource/newsreader` (the static cut; nothing imports it).

## 7. How to reproduce the specimens

The worktree `/home/user/Dawn/.claude/worktrees/agent-ac27a416d24fffa21` holds a specimen-only `theme.ts` and `fonts.ts`:
- `theme.ts` has a `FONTSETS` map chosen by `--props='{"fontset":"x1"}'`. One bundle renders every option.
- `fonts.ts` imports all candidate faces. It refuses to release `delayRender` until the chosen set's three families report `loaded`, so no specimen can show a fallback.

The bundles were made with `npx remotion bundle src/p4/entry.tsx` and `src/index.ts`, using a public dir of symlinks (p4, earth), so no media was copied. Each still was made with `npx remotion still <bundle> P4|P7-HALDANE out.png --frame=N --gl=swangle --scale=0.5 --props=…`.

Notes:
- The main tree's `fonts.ts` was **not** changed.
- A spot check of P7-HALDANE with the original `fonts.ts` rendered pixel-identical to the specimen "current" frame, so the current set is shown faithfully.

## 8. Hard-coded leftovers to clean (move (b))

Line numbers are as of HEAD `1ed2c3e`.

| File | What | Fix | In the film? |
|---|---|---|---|
| `src/type/WellsEarth.tsx` 25, 32 | **Wells cold-open quote in Inter Tight Variable** (own import) | `F_ARCHIVE` italic, to match Haldane. The per-letter 300→650 bolding works with Newsreader italic's wght 200–800. Re-check the measured layout | **Yes, the first card of the film** |
| `src/type/Wells.tsx` 6–7, 13 | P1-001 Wells card in Inter Tight | same, or delete (superseded by WellsEarth) | Root comp only |
| `src/p2b/Ruler.tsx` 68, 70 | `fontFamily="IBM Plex Mono"` | `F_MACHINE` | Yes (P2B) |
| `src/p2b/Pact.tsx` 91–92 | `fontFamily="IBM Plex Mono"` | `F_MACHINE` | Yes (P2B) |
| `src/p2b/Pfd.tsx` 45–46 | `fontFamily="IBM Plex Mono"` | `F_MACHINE` | Yes (P2B) |
| `src/p2b/Gate.tsx` 116 | `'"Archivo Variable", "Inter", sans-serif'` | `F_NARRATOR` | Yes (P2B) |
| `src/p3b/Telehealth.tsx` 25 (used at 95, 99) | canvas UI mock in `"Inter"` | `F_NARRATOR` (a diegetic app UI; Inter is exactly what the critic spots) | Yes (P3B) |
| `src/p2a/Diagrams.tsx` 165, 168 | doc-UI mock in `'Inter, sans-serif'` | `F_NARRATOR` (or the real product's face if it is meant to be a specific app) | Yes (P2A) |
| `src/coin/CoinFaces.tsx` 25 | `'IBM Plex Mono, monospace'` | `F_MACHINE` | Root comp (COIN-faces) |
| `src/coin/Coin.tsx` 23 | canvas `"Archivo Variable"` | `F_NARRATOR` | Coin asset texture |
| `src/p6/Heat.tsx` 88 | `'"Archivo Variable"'` | `F_NARRATOR` | Yes (P6) |
| `src/p5/Review5.tsx` 45 | `'"Archivo Variable", sans-serif'` | `F_NARRATOR` | Yes (P5) |
| `src/p5/Code.tsx` 155 | `'"Archivo Variable", sans-serif'` | `F_NARRATOR` | Yes (P5, P6, P7) |
| `src/sectionA/GoodCard.tsx` 12, 16, 19 | loads and names Newsreader itself | `F_ARCHIVE`; move its import to `fonts.ts` | Yes (Section A) |
| `src/charts/ThinkingCrossover.tsx` 7 + uses | `FONT_DISPLAY` / `FONT_MONO` (Inter / JetBrains) | repoint to `F_NARRATOR` / `F_MACHINE`, or retire P1-027-v01/v02 | Root comps (old versions) |
| `src/type/FontCompare.tsx` | Inter Tight comparison tool | delete | No |
| `src/lib/theme.ts` | `FONT_DISPLAY`, `FONT_MONO`; `"Inter"` / `"JetBrains Mono"` fallbacks | delete | all |
| `src/lib/fonts.ts` | Inter ×3, JetBrains ×2 imports and loads | delete | all |
| comments only | `type/PrintFrames.tsx` 3, `charts/ThinkingCrossoverV3.tsx` 4, `charts/ThinkingCrossoverV5.tsx` 4 mention Plex | update the text | — |

`src/open/DoomPage.tsx` (Liberation Serif) is a diegetic page mock and can stay.

After the clean-up, this should return only `theme.ts`:

```
rg -n "Inter|JetBrains|Plex|Archivo Variable|Newsreader Variable" motion/src
```
