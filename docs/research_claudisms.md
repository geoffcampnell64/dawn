# Claudisms and other AI-writing tells: research for on-screen text

Compiled 2026-12-12 for the on-screen text pass on "Dawn of the Superintelligence Era".
Scope: titles, chart titles, axis labels, captions, annotations, source lines, card copy.
Narration already follows the house guide: ≤35 words per sentence, ≤2 numbers per sentence, no aphorisms, no "not X but Y", dates instead of "this month".

**Evidence grades.** Each tell carries a grade.
- **[A]** At least one measured study plus independent corroboration.
- **[B]** Several practitioner sources agree, but nobody has measured it.
- **[C]** One source, or anecdotal evidence only. Treat as weak.

**How sources were read.** Sources [1] [10] [11] [12] [13] [14] [16] [17] [18] [20] were read directly. The rest are known only from search-engine summaries, because the news sites were outside this session's network allowlist. Figures from those sources are as reported, not checked against the original.

**Two warnings before using the list.**
1. No single tell proves anything. Wikipedia's own guide warns about false positives, and it says the em dash is useful only in combination with other signs [1]. The aim is to remove clusters of tells, not to reach zero.
2. Word lists go stale quickly.
   - Graphite found that 55-72% of a model family's tells were unique to one of its two latest versions [5].
   - Arize tested a fixed phrase list and found it caught only 9 of 153 human-flagged Claudisms. The author's conclusion: the problem is rhetorical moves, not wording [6].
   - So read each card for the *move* (announcing importance, contrast reframes, personification) as well as running the greps.

---

## 1. Ranked checklist for short on-screen text

The ranking weighs two things: how likely a viewer is to notice the tell, and how strongly it signals AI authorship.

### 1. Leftover scaffolding: placeholders, markdown and chat residue [A]
- **Examples:** `[insert chart title]`; `Date: 2025-XX-XX`; `**Key finding**` shown with literal asterisks; `Source: example.com`; a URL containing `?utm_source=chatgpt.com`; a stray `Note:` or `Caption:` label left in the text
- **Why it reads as AI:** Wikipedia editors log these as near-proof [1]. Pangram measures markdown at about 12× the human rate [9]. It is the one tell that is evidence rather than a hint.
- **Detect:** `\[(insert|add|todo|tbd|placeholder)[^]]*\]|\bTBD\b|\bTODO\b|\bXX+\b|lorem ipsum|example\.com|utm_source=|\*\*|^#{1,4} |oaicite|turn0search`
- **Fix:** Delete it, or fill it with the real value. Also check the rendered frames, not only the source text.

### 2. Em dashes, and spaced en dashes used as em dashes [A, partly Claude-specific]
- **Examples:** `Compute — up 4x since 2020`; `Training runs – now measured in gigawatts`; `OpenAI, Anthropic, Google — racing`
- **Why it reads as AI:** It is the best-known tell among general audiences.
  - The Economist (July/Aug 2026) found Claude was the only model tested that used more em dashes than human writers. ChatGPT used fewer than any writer [8].
  - Opus 5 measured 12.9-15.2 per 1,000 words [6][7].
  - Opus 5.5 cut em dash use by 95-99% [4][6][7]. Text drafted with Claude before October 2026 is therefore the high-risk material.
  - In medRxiv papers, the share of Discussion sections containing an em dash rose from 4.2% to 20.3% by 2025 [14].
  - Models wrap them in spaces, which goes against most style guides [1]. They also survive explicit "no markdown" instructions [13].
- **Detect:** `—|–| - `
- **Fix:** Use a colon for label-then-value (`Compute: up 4x since 2020`). Otherwise use a comma, a full stop, or two lines.
  - Keep en dashes only in number ranges (`2020–2026`). Note that the bare `–` pattern flags those ranges too, so check its hits by eye.

### 3. Announcing importance instead of stating the fact [A for Claude's "this matters"; A for the GPT-era words]
- **Examples:** `Why compute matters`; `This matters: a turning point for AI`; `A pivotal moment in the race`; `The numbers underscore the shift`
- **Why it reads as AI:**
  - Graphite found Opus 5.5 writes "this matters" about 116× as often as humans [3][4][5].
  - Wikipedia lists "significance puffery" as a core sign: "pivotal moment", "key turning point", "is a testament", "setting the stage for". It also lists the -ing tails "highlighting", "underscoring" and "showcasing" [1].
  - The Claude field guide flags caption openers that "announce importance instead of stating the fact" as high-risk in short text [16].
- **Detect:** `\b(why .{1,30} matters|this matters|pivotal|crucial|turning point|watershed|landmark|game[- ]chang|testament|underscor|highlight(s|ing)|showcas|ushers? in|paradigm shift|unprecedented|the key (to|moment|shift))`
- **Fix:** Replace the claim of importance with the fact that makes it important.
  - Before: `Why inference cost matters`
  - After: `Inference cost fell 280-fold, Nov 2022 to Oct 2024`

### 4. Contrast reframes and staccato negation in card copy [A]
- **Examples:** `Not a tool. A colleague.`; `It's not a chatbot, it's an agent`; `More than a model: a workforce`; `No hype. No fear. Just data.`
- **Why it reads as AI:**
  - Pangram measures "not just X but Y" at 3× the human rate [9].
  - The Washington Post's analysis of ChatGPT messages found variants in about 6% of July messages [23].
  - Claude watchers call the sentence-initial "It is not X. It is Y." the most-reported Claudism [16].
  - It survived Opus 5.5 as "is more than an X, it's a Y" [4].
  - "No X. No Y. Just Z." is a named rule in the claudisms.ai banlist [18].
  - The narration guide already bans this. Card copy is where it slips back in.
- **Detect:** `\b(not|isn't|aren't|wasn't)\b[^.!?]{0,40}[.,;:—]\s*(but |it's |it is |a |an |just )|\bnot (just|only|merely)\b|\bmore than (just )?an? \w+[,:—]|^no \w+\. no \w+\.|\brather than\b`
- **Fix:** Say only the positive half, and attach a fact.
  - `Agents completed 4-hour tasks by Oct 2026 (METR)`

### 5. Claude's stock vocabulary [B; mostly Claude-specific]
- **Examples:** `A load-bearing assumption`; `The shape of the race`; `The real tension: speed vs safety`; `Quietly, costs collapsed`; `An honest estimate`; `Dependable scaling`
- **Why it reads as AI:** These words are documented for Opus 4.7 to Opus 5 and Fable 5 [16][17][18][21][22]:
  - load-bearing, the shape of, sit with, throughline, the whole game, seam, grain, provenance, honest framing / honest caveat / honest take, the real tension, worth noting / worth naming, "move" used as a noun, lean into, the kicker.
  - "Dependable" is Opus 5.5's top statistical tell, at about 23× the human rate [3][4].
  - "Genuinely" and "quietly" are well known to Claude users. The only evidence found is anecdotal [C]. Max Read reports an OpenAI sample that used "quiet" ten times in about 759 words [26], so "quiet" is not Claude-only.
- **Detect:** `\b(load[- ]bearing|the shape of|sit with|throughline|the whole game|seams?|grain|provenance|honest(ly)?|genuine(ly)?|quiet(ly)?|the real (story|tension|question)|dependable|lean(s|ing)? into|the kicker|worth (noting|naming|stating))\b`
  - This pattern catches literal senses too (wood grain, "quiet room"), so review each hit.
- **Fix:** Use the plain word or delete it.
  - `load-bearing` → `critical`, or name what depends on it
  - `the shape of` → delete
  - `honest estimate` → `estimate`

### 6. Generic LLM vocabulary from the GPT era [A]
- **Examples:** `Navigating the AI landscape`; `A rich tapestry of labs`; `Unlocking transformative potential`; `Harnessing compute`
- **Why it reads as AI:** These words became excess vocabulary in academic and Wikipedia text after 2023 [1][11][12].
  - GPT-4o used "tapestry" 155× and "underscore" 107× as often as humans [11].
  - Wikipedia tracks how the list shifts:
    - GPT-4: delve, tapestry, pivotal
    - GPT-4o: enhance, fostering, showcasing
    - GPT-6 (mid-2026): leverage, multifaceted, prioritize [1]
  - Viewers learned these words first. They still read as AI even though current models use them less.
- **Detect:** `\b(landscape|tapestry|delve|intricate|realm|navigat\w+|unleash\w*|unlock\w*|harness\w*|transformative|revolutioni[sz]\w*|robust|seamless(ly)?|leverag\w+|multifaceted|ever[- ]evolving|in an era of|cutting[- ]edge|vibrant)\b`
  - In code files, "landscape" mostly matches the orientation setting. Grep only the text strings.
- **Fix:** Use a concrete noun or verb, or delete the word.

### 7. Copula avoidance: "serves as", "stands as", "represents" [A]
- **Examples:** `GPT-4 serves as the baseline`; `The chart stands as a record of…`; `This represents a 10x jump`
- **Why it reads as AI:** Wikipedia documents models avoiding "is" and "has" in GPT and Gemini output [1]. The Claude field guide rates it high-risk in captions [16].
- **Detect:** `\b(serves? as|stands? as|acts? as|functions? as|boasts?|represents? (a|the))\b`
- **Fix:** Use "is" or "has", or just the noun phrase (`Baseline: GPT-4, Mar 2023`).

### 8. Vague or hedged source lines [A for vagueness; B for hedging]
- **Examples:** `Source: industry reports`; `Source: public data, various`; `Experts estimate…`; `Analysis based on available information`; `may potentially reach…`
- **Why it reads as AI:**
  - Wikipedia lists vague attributions ("Experts argue", "Industry reports", "Observers have cited") [1].
  - It also lists hedges about availability ("not extensively documented") [1].
  - Hedging with "may provide" or "can provide" is a measured tell of GPT-6 Astra, at 275× Claude's rate [5]. That makes it a GPT habit more than a Claude one.
- **Detect:** `(sources?|data|via):\s*(various|industry|experts?|public|multiple|reports?|estimates?|internal|analysis)` plus `\b(may|might|could) (potentially|possibly)\b|\barguably\b`
- **Fix:** Write the source line as `Publisher, "Exact title", YYYY-MM-DD`. One named source beats three vague ones.

### 9. Personified abstractions, where the data or chart acts [C; Claude-specific]
- **Examples:** `The data speaks for itself`; `The curve tells the story`; `Benchmarks vouch for the gains`; `History refuses to wait`
- **Why it reads as AI:** A LessWrong post (Aug 2026) names this habit "Claudish": treating inanimate things as actors. Examples it quotes include "the disk will not lie to you" and "a green suite vouches for the paths it took" [20]. The slhck essay describes related compression [19]. There is no measurement behind it.
- **Detect:** `\b(data|chart|curve|numbers?|benchmarks?|evidence|graph|trend|history)\s+(speaks?|tells?|says?|argues?|vouch\w*|whispers?|refuses?|insists?)\b`
- **Fix:** Name who measured what.
  - `Epoch AI: training compute grew 4-5x per year, 2010-2024`

### 10. Formulaic titles: colon subtitles and "Rise of" / "Beyond" / "Navigating" [B for colons; C for the word list]
- **Examples:** `Compute: The Engine of Progress`; `The Rise of Reasoning Models`; `Beyond Benchmarks`; `From Chatbots to Agents`
- **Why it reads as AI:**
  - Measured: ChatGPT-4.0 put colons in 100% of its titles for medical papers, against 30% for the human authors. Its titles were also longer, a median of 16 words against 12.5 [15]. That is one study, one field and one model.
  - Unmeasured: the specific opener words are visible in AI title-generator output, but no study measures them [C].
  - Wikipedia flags formulaic section titles such as "Challenges and Legacy" and "Future Outlook" [1].
  - The film's own title follows a "Dawn of the X Era" frame. Avoid echoing that pattern in chapter cards.
- **Detect:** `^(the )?(rise|dawn|age|era|future|power|state) of\b|^(beyond|navigating|unlocking|inside|from) \w+|: (the|a|an|how|why|what) `
- **Fix:** Make the chart title the finding.
  - `Reasoning models doubled scores in 12 months`
  - Limit colon titles to one per section.

### 11. Triads and three-beat fragment cards [A for triads; B for fragment chains]
- **Examples:** `Faster, cheaper, smarter.`; `Three labs. Two years. One race.`; `Scale. Speed. Stakes.`
- **Why it reads as AI:**
  - Pangram measures triads at 4× the human rate [9]. Wikipedia lists the "rule of three" [1].
  - Practitioner guides flag "three short fragments, then a punchline" as a tell [24][25].
  - Newer models write shorter sentences: Opus 5.5 is reported 17% shorter [28], and GPT-6 uses more full stops [1]. Clipped staccato is therefore a 2026 tell in its own right.
- **Detect:**
  - Triads: `^\w+[,.] \w+[,.] (and )?\w+\.?$`
  - Fragment chains: flag cards where at least 3 consecutive sentences are each 4 words or fewer.
- **Fix:** Keep the item that carries data and give it a number and a date. Cut the rest.

### 12. Unusual Unicode and emoji in labels [A, vendor data]
- **Examples:** `Cost → near zero`; `≈10x`; `~$100B`; `✓ Passed`; `⚠ Risk`; `🚀`
- **Why it reads as AI:** Pangram measured rates in AI text against human text [9]:
  - "→": 48×
  - "≈": 241×
  - box-drawing "─": 940×
  - unusual Unicode overall: 71 vs 28 per 10k words
  - Pangram sells a detector, so treat these as vendor figures.
  - Arrows can be legitimate in chart annotations. The risk is arrows used as verbs inside sentences.
- **Detect:** `→|⇒|≈|~|✓|✔|✅|⚠|🚀|✨|─|━|•` (use alternation; bracket classes break on multibyte characters in `grep -P` without a UTF-8 locale)
- **Fix:**
  - Write "to", "about" or "roughly".
  - Keep ↑ and ↓ only as chart glyphs, never inside sentences.
  - Avoid "~" in narrated numbers (the house guide says numbers as words).

### 13. Title Case On Every Card [B, weak alone]
- **Examples:** `The Dawn Of A New Era In Computing`; `Training Compute Of Notable Models`
- **Why it reads as AI:** WikiProject AI Cleanup lists title-case headings as a sign [1][2]. It is weak evidence on its own, because many human style guides use title case.
  - What looks machine-made is *inconsistency*: title case on some cards and sentence case on others.
- **Detect:** `^(?!.*\b[a-z]{4,}\b)(?:.*?\b[A-Z][a-z]+\b){3,}`
- **Fix:** Pick one case style for each element type (sentence case suits data charts) and apply it everywhere.

### 14. Compressed jargon labels and "diff narration" [B; Claude-specific]
- **Examples:** `Coverage-aware cost projection`; `Ledger-derived compute estimate (exact / lower-bound)`; `Updated: now vs. v1`; `Revised framing`
- **Why it reads as AI:**
  - Claude watchers describe noun-stack labels that hide the plain meaning [16][19].
  - They also describe "diff narration": text written for a reader who saw the previous draft [16][19].
  - Both come from iterative editing with Claude, which is how this film's text was made.
- **Detect:**
  - Noun stacks: `\b\w+-(aware|derived|driven|based|first|native)\b`
  - Diff narration: `\b(updated|revised|now|new|v\d)\b` in labels
  - Also ask a fresh reader to explain each label.
- **Fix:** Write the label for a first-time viewer.
  - `Estimated cost (lower bound)`

### Combined grep

Run this from `/home/user/Dawn` over the text sources only. Each pattern above has false positives, so read every hit.
```
rg -n -i -P --glob '!**/node_modules/**' -e '<pattern>' motion/src theme script
```

---

## 2. Tells that matter mainly in long prose (narration)

Check these in the script, not on cards. Items already banned by the house guide are marked (G).

1. **Present participial "-ing" tails.** Example: "…, highlighting the scale of the shift." Instruction-tuned models use these clauses at 2-5× the human rate; GPT-4o is highest at 5.3× [11]. Wikipedia lists them too [1].
2. **Nominalizations and phrasal coordination.** These run at 1.5-2× the human rate [11]. Example: "the acceleration of the deployment of…".
3. **Paragraph-final quotable line or aphorism** (G). Claude users single it out as "the short quotable sentence at the end of every paragraph" [17].
4. **Signposting and teasing instead of saying.** Examples: "Here's where it gets interesting", "The result?", "Here's the thing", a rhetorical question followed by its answer [16][25].
5. **Cleft emphasis and verdict intensifiers.** Examples: "What makes this remarkable is…", "It's worth noting that…" [17][18].
6. **Section summaries.** Examples: "In summary", "Overall". Less common after 2024 [1].
7. **Elegant variation.** The same thing gets renamed each time it appears, e.g. "the lab… the firm… the San Francisco company" [1].
8. **Vague "connection" verbs.** Examples: "associated with", "in connection with" [1].
9. **Recurring-thought clefts.** Example: "I keep coming back to…" [18].
10. **Uniform rhythm.** Every sentence is 12-20 words long. GPT-6 converged on 8-20 words [1]. Vary the length on purpose.
11. **Anaphora and rule-of-three paragraphs.** Example: "It's faster. It's cheaper. It's everywhere." [17].
12. **Coaching and compliment register.** Mostly a chat habit, but it can leak into narration: "you might be wondering…" [16][17].

---

## 3. Claude-specific versus generic LLM

| Tell | Who it marks | Basis |
|---|---|---|
| Em dashes at high density | Claude, especially before Opus 5.5 (Oct 2026). ChatGPT dropped them earlier. Gemini 3.1 Pro has almost none | [4][6][7][8] |
| "this matters", "why X matters" | Claude Opus 5.5 (116×) | [3][4] |
| "dependable" | Claude Opus 5.5 (about 23×) | [3][4] |
| load-bearing, the shape of, sit with, honest framing, the real tension, "move" as a noun, seam, grain | Claude Opus 4.7 to 5, Fable 5 | [16][17][18][21][22] (no frequency data) |
| "It is not X. It is Y." / "more than an X, it's a Y" | Generic, but the most-reported Claudism | [4][9][16][23] |
| Personified abstractions ("the data vouches") | Claude (Fable 5) | [20] (one essay) |
| Compressed noun-stack labels, diff narration | Claude, especially after many revision passes | [16][19] |
| Fewer bold words and headers; plain lists; "based on", "according to" | Claude, per classifier study | [10] |
| Bold key points, markdown headers, "certainly", "overall", "such as" | ChatGPT | [10] |
| Heavy italics | Gemini | [10] |
| delve, tapestry, intricate, underscore, showcasing, fostering | GPT-4/4o era; generic now | [1][11] |
| leverage, multifaceted, prioritize; short sentences; "may provide" hedges | GPT-5/6 | [1][5] |
| Colon subtitles in titles | ChatGPT-4.0 measured; probably generic | [15] |
| Triads, title case, placeholders, unusual Unicode | Generic | [1][9] |

Overall pattern: Claude is converging on human word frequencies faster than GPT, per Graphite's chief AI officer [4]. The Claude tells that remain are rhetorical moves (announcing importance, reframes, personification, compression) more than single words [6].

---

## 4. Sources

Sources marked * were read directly. The rest are known from search-engine summaries.

1. * Wikipedia, "Wikipedia:Signs of AI writing" (WikiProject AI Cleanup), as of Dec 2026. https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
2. The Decoder, "Here's how to spot AI writing, according to Wikipedia editors". https://the-decoder.com/heres-how-to-spot-ai-writing-according-to-wikipedia-editors/
3. Graphite, "AI Tells: Opus 5.5 Update" (Sep/Oct 2026). Graphite is a marketing firm. https://graphite.io/five-percent/research/ai-tells-opus-5-5-update
4. TechCrunch, "Opus 5.5 loves to tell you 'this matters' (and other AI writing tells)", 2026-10-01. https://techcrunch.com/2026/10/01/opus-5-5-loves-to-tell-you-this-matters-and-other-ai-writing-tells/
5. Inc., "Wondering If AI Wrote That Document? These Are the Surprising New Clues" (Graphite data). https://www.inc.com/chris-morris/wondering-if-ai-wrote-that-document-these-are-the-surprising-new-clues/91413963
6. J. Bennett, Arize, "Anthropic says it fixed Claude's writing. I ran the evals to check", 2026-09-29. Arize is a vendor. https://arize.com/blog/anthropic-says-it-fixed-claudes-writing/
7. BleepingComputer, "Claude Opus 5.5 uses 95 percent fewer em dashes but its answers are getting longer" (Arena data). https://bleepingcomputer.com/news/artificial-intelligence/claude-opus-55-uses-95-percent-fewer-em-dashes-but-its-answers-are-getting-longer
8. The Economist AI-writing study (55,940 sentences), via BizNews https://www.biznews.com/tech/spot-ai-written-text and Daring Fireball https://daringfireball.net/linked/2026/08/11/economist-ai-writing
9. Pangram, "9 Signs of AI Writing, Backed by Data". Pangram sells a detector. https://www.pangram.com/signs-of-ai-writing
10. * Sun et al., "Idiosyncrasies in Large Language Models" (2025). https://arxiv.org/abs/2502.12150
11. * Reinhart et al., "Do LLMs write like humans? Variation in grammatical and rhetorical styles", PNAS 122 (2025). https://arxiv.org/abs/2410.16107
12. * Kobak et al., "Delving into LLM-assisted writing in biomedical publications through excess vocabulary", Science Advances (2025). https://arxiv.org/abs/2406.07016
13. * "The Last Fingerprint: How Markdown Training Shapes LLM Prose" (2026). https://arxiv.org/abs/2603.27006
14. * Em dash use in medRxiv Discussion sections, 2020-2025 (2026). https://arxiv.org/abs/2606.29540
15. Sebo, Nie & Wang, "How ChatGPT writes scientific titles in medical research", JMLA 114(3), 2026. https://jmla.pitt.edu/ojs/jmla/article/view/2266
16. * "Claudisms, 2026 field guide", smixs/awesome-claude-output-styles (community). https://github.com/smixs/awesome-claude-output-styles/blob/main/docs/claudisms-2026.md
17. * varied-voice skill, classicgoldbug (community). https://github.com/classicgoldbug/varied-voice
18. * signs-of-ai-writing-skill, qzxcle, and the claudisms.ai banlist (community). https://github.com/qzxcle/signs-of-ai-writing-skill and https://claudisms.ai/
19. slhck, "Claudish", 2026-06-22. https://slhck.info/software/2026/06/22/claudish.html
20. * redsea, "Why does Claude seem to make abstract things into actors?", LessWrong, 2026-08-28. https://www.lesswrong.com/posts/odDt3qkqnbc4r2fu6/why-does-claude-seem-to-make-abstract-things-into-actors
21. Y. Thakker, explainx, "Claude Opus 5 Claudisms: why it says 'load-bearing'", 2026-08-11. https://explainx.ai/blog/claude-opus-5-load-bearing-claudisms-writing-tells-2026 ; also Matsuoka, https://hyperdev.matsuoka.com/p/the-word-problem-why-developers-cant
22. Hacker News, "Load-Bearing: vocabulary trend analysis of Claude coding agents". https://hn.svelte.dev/item/49461817
23. J. Quittner, Decrypt, "The 5 Biggest 'Tells' That Something Was Written By AI", 2025-11-17 (cites a Washington Post analysis of 328,744 ChatGPT messages). https://decrypt.co/348923/5-biggest-tells-something-written-ai
24. jbaruch, blog-writer "AI anti-patterns" reference (tessl). https://tessl.io/registry/jbaruch/blog-writer/1.1.4/files/references/ai-anti-patterns.md
25. Search Engine Journal, "And the truth? This writing style screams AI". https://beta.searchenginejournal.com/and-the-truth-this-writing-style-screams-ai/555854/
26. M. Read, "Will A.I. writing ever be good?", on S. Kriss, "Why Does A.I. Write Like … That?", NYT Magazine, Dec 2025. https://maxread.substack.com/p/will-ai-writing-ever-be-good ; https://longreads.com/2025/12/04/why-does-a-i-write-like-that
27. PCWorld, "Does my writing sound like AI? Claude has thoughts". https://www.pcworld.com/article/3179916/does-my-writing-sound-like-ai-claude-has-thoughts.html
28. HackerNoon, "Claude Opus 5.5 writes with 17% shorter sentences" (headline only seen). https://hackernoon.com/claude-opus-55-writes-with-17percent-shorter-sentences-how-it-reads-more-human
