# Research: visual tells that make a video read as LLM / AI-made (2025-2026)

Compiled 2026-12-12 for *Dawn of the Superintelligence Era*. This is web research and no project file was audited. The grep patterns in section 1 are suggestions to run against `motion/src`.

**Evidence quality.** Almost everything here comes from designer blogs, skill and rule files, community catalogues and journalism. There is little measured research. The exceptions are Kamali et al. (CHI 2025) on AI images [17] and the Manim-generation papers [15][16]. The tells with the most independent support are Inter and other default fonts, purple/indigo gradients, glow and glass effects, fade-in-everything motion, and garbled text and impossible objects in images. I fetched sources [1][3][4][31] directly. The rest are cited from search-engine summaries of the page, because the session's network blocked most hosts. **[weak]** means one weak or vendor source. **[inference]** means no source was found and the point is practitioner judgement.

**Root cause, worth knowing.** Anthropic's own write-up says unguided Claude output "almost always" converges on Inter, purple gradients on white and minimal animation. It calls this "distributional convergence": without direction the model samples "the high-probability center" [1]. It also warns that when one default is banned, the model converges on the *next* default, naming Space Grotesk [1]. A widely shared "LLM UI smells" gist adds a second cause: RLHF raters reward output that looks flashy and complete at a glance [7]. The practical consequence is that you cannot fix this by banning a single font or colour. The project needs its own explicit system (palette, type scale, easing set, layout grid) that every scene imports.

**Fast audit method [inference].** Use a contact sheet, one frame every 5 seconds:
`ffmpeg -i cut.mp4 -vf "fps=1/5,scale=480:-1,tile=6x5" sheet_%03d.png`.
For a shot-length histogram, use PySceneDetect (`scenedetect -i cut.mp4 detect-content list-scenes`). Look at the sheets at thumbnail size. The tells below stand out much more as a grid than they do while you scrub.

---

## 1. Ranked checklist

The ranking combines how strongly audiences link the tell to AI, how often Claude-written code produces it, and how cheap it is to fix. Each entry gives **Looks** (what it looks like and why it reads as AI-made), **Frame** (how to spot it in a still), **Code** (how to find it in React/Remotion) and **Fix**.

### A. Code-generated graphics

**1. Purple/indigo-to-blue gradients, and neon cyan or violet glow on near-black**
- *Looks:* 135-degree violet-to-indigo or purple-to-blue washes behind titles and cards, and cyan glows on dark navy. Anthropic, the ban lists and Creative Boom's 2026 reader poll all name gradients as the single most recognisable AI default. Creative Boom says gradients have been "absorbed into the default toolkit of image generators and design templates" and have lost any sense of intentionality [1][2][3][4][10].
- *Frame:* the dominant hue sits in the 240-290 degree range, or there are cyan halos on dark backgrounds. If you can't name the palette's source (a brand, a period, the subject), it is probably the default.
- *Code:* `rg -n "linear-gradient\(135deg|#667eea|#764ba2|#6366f1|#8b5cf6|#7c3aed|#a855f7|#06b6d4|#22d3ee|#00ffff|indigo|violet|purple"`. Every gradient using the same angle is also a tell [3].
- *Fix:* one named palette in `theme/tokens.json` with a dominant colour and one sharp accent. Anthropic says "dominant colors with sharp accents outperform timid, evenly-distributed palettes" [1]. Use mostly flat fills. Allow one gradient per shot and only when it means something, such as a heat ramp or time of day.

**2. Default typefaces and "second-order defaults"**
- *Looks:* Inter, Roboto, Arial or the system font set in both display and body. When those are banned, the model reaches for its *next* favourites: Space Grotesk, or JetBrains Mono / IBM Plex Mono as the "tech" voice [1][2][3][4]. Title Case and uniform weights (400/500 everywhere) are also listed tells [3]. A Remotion critique calls an un-loaded fallback font "the fastest way to look generic" [11] **[weak]**.
- *Frame:* the neo-grotesk headline looks like a SaaS landing page, or a mono font appears on every label.
- *Code:* `rg -n "Inter|Roboto|Arial|Helvetica|system-ui|sans-serif'|Space Grotesk|JetBrains Mono|Plex Mono|Geist|Plus Jakarta"`. Also check that fonts are actually loaded (`@remotion/google-fonts` or `staticFile` + `loadFont`) and not silently falling back.
- *Fix:* a deliberate pairing that suits the film's tone. Examples: an editorial serif for the narrator's voice, a characterful grotesk for display, and mono only for literal machine output. Set a real hierarchy (for example 700/600/500/400), use tight tracking on large display text, and use sentence case [3]. The project already uses Inter / Inter Tight / JetBrains Mono / IBM Plex Mono heavily, which is exactly the default cluster. Keep at most one of them.

**3. Fade-and-slide-in everything, with uniform easing and metronomic stagger**
- *Looks:* every element enters with opacity 0 to 1 plus a 20-40px rise, on the same curve, at the same speed, staggered by a fixed `i * N` frames. A Remotion motion-graphics skill names "linear easing, opacity-only fades, simultaneous entrances, flat colours, no texture" as the generic AI-video look [12]. The ban list flags "fade-up on every element", default `ease`/`linear` curves and "motion for its own sake" [3][10]. A tutorial lists "everything animating at once" as a common generated-Remotion failure [11] **[weak]**.
- *Frame:* scrub and count the entrances. If every element arrives the same way, it reads as a template, like an animated PowerPoint [13].
- *Code:* `rg -c "opacity: ?interpolate"` per file. Also check `interpolate(` calls with no `easing:` (the default is linear [14]), a single shared `Easing.inOut(Easing.cubic)` or identical `spring({config})` everywhere, and `delay = i \* \d+`.
- *Fix:* motion should express a state change, such as growth, causation, comparison or transfer, rather than "arrival". Build a small easing vocabulary: fast-out/slow-in for things that land, anticipation for things that launch, and hard cuts for emphasis. Vary stagger intervals and entrance directions with the content. Let some elements simply *be there* at the cut. Use `spring()` with tuned damping and mass for physical objects and `Easing.bezier` for UI [14].

**4. Centred title + subtitle card, centred everything, and three equal rounded cards**
- *Looks:* a big centred headline over a smaller grey subtitle on a gradient, or a row of 3-4 identical rounded cards, each with an icon, a bold title and two lines of text. These are the "meta-fingerprints" in both ban lists, along with one radius (about 12-24px) on everything and shadow + border + tint all on one card [3][4]. A Claude Code motion rules file also bans "centred title on gradient" [11] **[weak]**.
- *Frame:* the composition is symmetrical about the vertical axis, with boxes inside boxes ("card inception") [7].
- *Code:* `rg -n "justifyContent: ?'center'.*alignItems: ?'center'|textAlign: ?'center'|borderRadius: ?(1[2-9]|2[0-4])|boxShadow"`. Also look for `.map(` rendering N identical card components.
- *Fix:* use left or asymmetric editorial layouts (60/40, 7+5 grids), with type set directly on the image or field instead of in a box. Use cards only when the grouping is the point, and vary their size. Put the title where the eye already is.

**5. AI-topic visual clichés: glowing brains, circuit boards, plexus nodes, particles, "descending code", robots**
- *Looks:* drifting particles, connect-the-dots node networks, glowing circuit traces, a blue holographic brain. The Better Images of AI guide lists "white robots, descending code, computerised brains" as clichés that reinforce stereotypes [24]. A critique describes the genre as "glowing, abstract, blue-tinted veneers" [24]. Stock libraries sell the plexus look as a generic background for "corporate, documentary, medical" use, which is why it reads as filler [32] **[weak]**. This is the highest-risk tell for a film *about* AI.
- *Frame:* the background moves but carries no information. If you can remove it without losing meaning, it is decoration.
- *Code:* `rg -n "particle|plexus|nodes|edges|neuron|Math\.random|Array\.from\(\{ ?length: ?\d{2,}"`. `Math.random` in Remotion is also a determinism bug, so use `random(seed)`.
- *Fix:* apply the Better Images of AI tests of *necessity* and *specificity* [24]. Show the actual thing: data centres, GPU boards, power lines, people annotating data, real loss curves, real papers. If you need an abstract field, derive it from data so it means something, for example one dot per training run sized by FLOPs.

**6. Glow, glass and gradient text**
- *Looks:* `backdrop-filter` frosted panels, outer glows on lines and text, rainbow or gradient-clipped headlines, animated conic borders [3][5]. pixelslop rates gradient text at the top severity (3/3) [5].
- *Frame:* soft halos around strokes and type, or a translucent blurred panel over a busy background.
- *Code:* `rg -n "backdropFilter|backdrop-filter|blur\(|textShadow|drop-shadow|boxShadow: ?'0 0 |WebkitBackgroundClip|background-clip: ?text|conic-gradient"`.
- *Fix:* use crisp strokes. Reserve glow for a single semantic event (for example "the threshold is crossed"). Glass is limited to one element per film section [3].

**7. Emoji and icon soup**
- *Looks:* sparkles, rockets, lightning bolts and brains as bullets, an icon in a tinted circle on every card, one default icon set (Lucide/Heroicons) at one size [3][4].
- *Frame:* an icon next to every label, or icons that repeat the word they sit beside.
- *Code:* `rg -nP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]"` and `rg -n "lucide|heroicons|react-icons"`.
- *Fix:* no emoji at all. Draw custom pictograms in the film's own line weight, or use none. Real logos and photos beat icons.

**8. Text failures: overlapping, clipped, wrapped by accident, or tiny mono labels**
- *Looks:* labels colliding with lines or each other, words cut at the frame edge, and 10-14px all-caps tracked mono "telemetry" captions that cannot be read on a phone. One study of LLM-generated Manim explainers reports frequent "minor visual layout inaccuracies" [15]. Another names "visual-logic drift", where visuals stop matching the maths through timing errors or missing steps [16]. A Remotion write-up reports a title breaking onto two lines because of a hard-coded position [11] **[weak]**. The tiny-mono-label habit is **[inference]**: it is common in Claude output, but no source names it.
- *Frame:* check every contact-sheet frame at 480px wide. If a label can't be read there, it can't be read on a phone.
- *Code:* `rg -n "fontSize: ?(\d|1\d|2[0-3])\b"` at 1920x1080. Also look for `letterSpacing` together with `textTransform: 'uppercase'` on labels, hard-coded `left:`/`top:` pixel positions around text, and `whiteSpace: 'nowrap'`.
- *Fix:* set a minimum of about 28px at 1080p (rule of thumb **[inference]**). Use `@remotion/layout-utils` `measureText`/`fitText` instead of magic coordinates. Keep text inside title-safe margins, and render a frame-by-frame overlap check on label bounding boxes.

**9. Placeholder or fake-precise content and decorative "data"**
- *Looks:* round invented stats ("10,000+", "99.9%"), "Acme"/"John Doe" names, lorem ipsum, and fake HUD readouts with random numbers ticking up [3][4]. The "LLM UI smells" gist calls copy that narrates the system *context leakage* [7].
- *Frame:* numbers with no source line, or counters animating to values nobody asked about.
- *Code:* `rg -n "lorem|Acme|John Doe|Jane|TODO|placeholder|XXX|10,000\+|99\.9|toFixed\(.*Math\.random"`.
- *Fix:* every number on screen comes from `data/` and carries a source line (see the OWID practice in section 2). Delete any figure the narration doesn't use.

**10. Over-labelling and redundant annotation**
- *Looks:* every element captioned, a legend *and* direct labels *and* a subtitle restating the narration, corner labels and frame borders ("SYS//", "FIG. 03", timestamps). The Claude Code motion rules file bans "corner labels and frame borders" as AI-video giveaways [11] **[weak]**.
- *Frame:* more than about 7 text items on screen, or on-screen text that repeats the VO word for word.
- *Code:* count `<text`/`<div>` text nodes per scene, and look for `position: 'absolute'` labels pinned to all four corners.
- *Fix:* direct-label the one or two series that matter and drop the legend [45][46]. Text shows what the VO can't say (numbers, names, sources).

**11. Default chart-library styling**
- *Looks:* stock Recharts/Chart.js/d3 axis ticks, gridlines on every value, default categorical colours, and a tooltip-style box in a video where nothing can be hovered [3].
- *Code:* `rg -n "recharts|chart\.js|d3-scale-chromatic|schemeCategory10|tableau10"`.
- *Fix:* a house chart style: few gridlines, the labelled endpoint value, highlight-one-grey-the-rest, consistent units, and a source line.

### B. AI-generated imagery (Seedream/Midjourney plates)

**12. Garbled text and pseudo-glyphs.** Signs, screens, labels and book spines with near-letters. This is the most consistent remaining image tell, and it gets worse with longer or technical text [18][23]. *Frame:* zoom to 200% on every surface that could carry text. *Fix:* paint the text out, or replace it with real text composited in the motion layer. Prompt for "no text" and accept blank screens.

**13. Functional implausibility, impossible machines and physics errors.** Cables that go nowhere, server racks with no ports, robot joints that can't articulate, shadows pointing different ways, wrong scale between people and objects [17][19]. Kamali et al.'s CHI 2025 taxonomy groups these as anatomical, stylistic, functional and physics categories. In their study, people were *least* accurate on functional implausibilities, so a casual viewer won't consciously notice, but engineers in the audience will [17]. *Fix:* have someone who knows the hardware review every machine plate. Prefer real photographs or Blender models for anything technical, and keep AI plates to atmosphere.

**14. The "Midjourney look".** Glossy, over-rendered surfaces, rim/"kicker" back-light on every subject, volumetric fog, teal-and-amber cinematic grading, near-perfect facial symmetry, faces "a little too gorgeous", waxy poreless skin, oversaturation [17][20][21][22][23]. Eye magazine quotes a designer calling it a "sugar high"; Fast Company calls the gen-AI aesthetic "glossy" and already "a tired trope" [21][22]. *Frame:* check for every image sharing one lighting recipe. *Fix:* prompt for documentary or press-photo looks (on-camera flash, overcast, motion blur, imperfect framing). Grade all plates *with* the stock footage so they share grain, black level and colour. Add film grain over everything.

**15. Hands and anatomy.** Merged or extra fingers and stiff poses are now rarer but still checked first by viewers [23]. *Fix:* crop, re-roll, or avoid hands in hero frames.

**16. 2.5D parallax artefacts [inference].** Stretched edge pixels, halos around cut-out subjects, background layers that "breathe", and inpainted backgrounds that smear. *Fix:* keep parallax displacement small (a few % of frame width), clean-plate the backgrounds, and avoid parallax on hair and fine detail.

### C. Editing and structure

**17. Narration over an endless montage of loosely related stock or AI stills.** Coverage of slop channels describes "repetitive photo montages ... over an AI-generated script" and "a synthetic voice ... over a slideshow of stock images" [25][28]. One Tildes commenter's heuristic was to "assume any video that's purely voiceover on top of rolling b-roll or stock-footage to be AI" [27] **[weak, but it shows the audience prior]**. Literal-keyword stock (narration says "growth", a plant sprouts) is the giveaway. *Fix:* each shot should carry evidence or an argument, such as a document, a chart, a real place or a real person, rather than illustrating a word.

**18. Constant slow zoom (Ken Burns) on every still.** The effect is a default in every NLE and is used "out of necessity due to a lack of footage" [33]. Practitioners call slow push-ins on every still "overused" [33] **[weak]**. *Fix:* hold some stills dead, use motivated moves (pan *to* the detail the VO names), cut instead of drift, and vary the direction and speed.

**19. Uniform shot length and cuts not tied to the narration [inference].** Template pipelines produce a cut every N seconds regardless of the sentence. *Detect:* a PySceneDetect histogram, where a narrow spike (for example, everything 4-6 s) is the tell. *Fix:* cut on the VO's beats, with long holds on key ideas and fast runs in lists.

**20. Wall-to-wall generic music bed, whoosh-on-every-transition, word-by-word yellow captions.** One caption vendor says the "yellow highlight + woosh + ALL CAPS" package has become generic [31] **[weak]**. The music-bed point is **[inference]**. *Fix:* let music drop out under key arguments, score to structure, and use sound design specific to the object on screen.

**21. Channel-level signals.** A synthetic or shared AI voice, very high output, recycled template [26][30]. YouTube's 2025-26 enforcement targets "mass-produced" templated content, and faceless human channels have been caught as collateral damage [29]. Visible authorship (a byline, sourced claims on screen, one distinctive recurring visual device) counters this.

---

## 2. What reads as hand-made, high-craft instead

Common thread: **a system, not defaults; motion that means something; evidence on screen; restraint; texture.**

- **Kurzgesagt.** Research and a public source sheet come first. Each scene's visual metaphor is sketched before illustration. The VO is recorded first and sets animation timing. The style mixes vector, pixel illustration and infographics in one consistent world: rounded shapes, a bright but tightly controlled palette, and recurring characters (birds), all set against a deadpan narrator [34]. *Takeaway:* one invented visual world with its own rules, timed to the VO, and never generic "tech" imagery.
- **Vox (and ex-Vox: Johnny Harris, Phil Edwards).** Recognisable from reused house motifs: fonts, colours, animation habits [36]. A Vox producer: "you can't rely on some sort of decoration" [37]. Graphics are often animated on twos (about 12 fps in a 24 fps timeline), giving a slightly stuttered hand-made rhythm [35]. Real archival documents are scanned, highlighted and "brought to life" [38]. Map-driven explanation was co-developed by Harris at Vox [44]. *Takeaway:* animate on twos for collage layers, show the primary document with a hand-drawn highlight, and add paper or print texture.
- **Our World in Data.** The source is shown "prominently in every visualisation", with a "learn more about this data" layer. Small multiples instead of spaghetti overlays, and an explicit choice between shared and independent axes [39]. *Takeaway:* a source line on every chart, few colours, direct labels, and a single comparison per chart.
- **Bloomberg graphics.** "The data is the story", and the graphic walks the viewer through it rather than decorating text [41]. A 20-30 person team works to house standards [40]. Terminal-themed motion pieces use a restrained amber/red/green-on-black palette taken from the product itself [40] **[weak]**. *Takeaway:* palettes derived from the subject's own world, not from "tech".
- **Real Engineering.** Blueprint-style technical animation by a credited team (writer, editor, animators, sound designer) [42]. Mechanisms are drawn as they actually work, which directly counters tell 13.
- **Neo.** About 3M subscribers, short documentaries on politics, geography and society [43]. Its visual style was **not verified** in any source found, so watch it directly before citing it as a model.
- **3Blue1Brown [general knowledge, unsourced].** Colour assigned to meaning (each quantity keeps its colour all video), and animation that *is* the transformation being explained. The generic LLM-Manim imitations miss exactly this [15][16].

**Concrete craft moves for this film [synthesis of the above, partly inference]:**
1. Write a one-page look bible (palette with a dominant colour and an accent, 2-3 typefaces, 4-5 named easings, a grid, a texture layer) and make every Remotion scene import it. Never use inline hex.
2. Give every motion a reason, and allow hard cuts and still holds.
3. Show artefacts of reality: real papers, real charts with sources, real hardware, real people.
4. Add imperfection: grain, paper and print texture, on-twos timing for collage, slight registration offsets.
5. Use asymmetric editorial composition, with type on the image and not in cards.
6. Vary rhythm: shot lengths follow the argument.

---

## 3. Sources

Of the URLs below, only [1], [3], [4] and [39] were fetched directly. The others are cited from search-engine summaries of the page.

1. Anthropic, "Improving frontend design through Skills" (2025): https://claude.com/resources/articles/improving-frontend-design-through-skills
2. Anthropic `frontend-design` skill (mirror): https://www.mintlify.com/anthropics/skills/reference/frontend-design
3. Laith0003, "Anti AI slop ban list" (GitHub wiki): https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list
4. Laith0003, "How to detect AI slop in your design": https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design
5. pixelslop, AI slop pattern catalogue (25 fingerprints, severity-rated): https://github.com/gabelul/pixelslop
6. impeccable, anti-patterns catalogue: https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns
7. "LLM UI smells" gist, via Simon Willison (Dec 2026) and AI Weekly: https://simonwillison.net/2026/Dec/7/llm-ui-smells/ ; https://aiweekly.co/alerts/gist-names-eight-llm-ui-smells-blames-rlhf-and-training-data
8. "Why every AI-built website looks the same: blame Tailwind's indigo-500" (DEV) **[weak, title only]**: https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p
9. "AI design isn't ugly, it's fluent, and that's the problem" (UX Collective) **[weak, title only]**: https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c
10. Creative Boom, "10 trends creatives are so over in 2026": https://creativeboom.com/insight/10-trends-creatives-are-so-over-in-2026/
11. AutoAE, "Why Claude Remotion videos look flat" **[weak, vendor]**: https://autoae.online/blog/claude-remotion-videos-look-flat
12. Remotion motion-graphics Claude skill **[weak, community]**: https://claudskills.com/skills/remotion-motion-graphics/SKILL.md
13. "I asked AI for a video, it gave me an animated PowerPoint" (DEV) **[weak, title only]**: https://dev.to/sarahpan/i-asked-ai-for-a-video-it-gave-me-an-animated-powerpoint-1dp8
14. Remotion docs, Easing / spring: https://www.remotion.dev/docs/easing
15. TheoremExplainAgent (arXiv 2502.19400): https://arxiv.org/html/2502.19400v2
16. ManiBench (arXiv 2603.13251): https://arxiv.org/html/2603.13251v1
17. Kamali et al., "Characterizing Photorealism and Artifacts in Diffusion Model-Generated Images" (CHI 2025), plus Kellogg summary: https://arxiv.org/pdf/2502.11989 ; https://insight.kellogg.northwestern.edu/article/ai-photos-identification
18. "Lost for words: why text in AI images still goes wrong" (UX Collective): https://uxdesign.cc/lost-for-words-why-text-in-ai-images-still-goes-wrong-b5232c39bd11
19. TechSpot, "AI images getting harder to spot, but physics gives them away": https://www.techspot.com/news/112338-ai-images-getting-harder-spot-but-physics-gives.html
20. "The AI aesthetic: what it is and why it matters" (DEV) **[weak]**: https://dev.to/onsen/the-ai-aesthetic-what-it-is-and-why-it-matters-52g8
21. Eye magazine, "Ultra-process" (Winter 2025): https://www.eyemagazine.com/feature/article/ultra-process
22. Fast Company, "One year in, the gen-AI aesthetic is already a tired trope": https://fastcompany.com/91001568/one-year-in-the-gen-ai-aesthetic-is-already-a-tired-trope
23. Digital Camera World, "5 surefire ways to spot an AI-generated image": https://www.digitalcameraworld.com/features/generative-or-genuine-my-5-surefire-ways-to-spot-an-ai-generated-image
24. Better Images of AI, guide (2023) and image library: https://blog.betterimagesofai.org/wp-content/uploads/2023/02/Better-Images-of-AI-Guide-Feb-23.pdf
25. 404 Media, "AI-generated 'boring history' videos are flooding YouTube" (2025): https://www.404media.co/ai-generated-boring-history-videos-are-flooding-youtube-and-drowning-out-real-history/
26. DocumentaryTube, "YouTube is drowning in AI slop channels": https://www.documentarytube.com/blog/youtube-is-drowning-in-ai-slop-channels/
27. Tildes discussion of AI history channels **[weak, forum comment]**: https://tildes.net/~tech/1wcq
28. Slashdot / Gizmodo on AI channels' photo montages: https://tech.slashdot.org/story/25/07/10/2327220
29. The Next Web, "YouTube's AI slop purge is punishing faceless creators" (2026): https://thenextweb.com/news/youtube-ai-slop-crackdown-faceless-creators-collateral-damage
30. Unslop, "How to tell if a YouTube video is AI-generated" **[weak]**: https://unslop.pages.dev/blog/how-to-tell-if-a-youtube-video-is-ai-generated.html
31. BlitzCut, "TikTok caption trends 2026" **[weak, vendor]**: https://blitzcutai.com/blog/tiktok-caption-trends-2026
32. Creative Cow plexus tutorial / stock plexus listings **[weak, indirect]**: https://creativecow.net/?p=2434120
33. Ken Burns effect (Wikipedia; MasterClass guide): https://en.wikipedia.org/wiki/Ken_Burns_effect ; https://www.masterclass.com/articles/how-to-use-the-ken-burns-effect-in-a-documentary
34. Kurzgesagt, "Our video process": https://kurzgesagt.org/youtube/
35. PremiumBeat, "Replicating a Vox motion graphic": https://www.premiumbeat.com/blog/replicating-vox-motion-graphic/
36. Kapwing, "How to make informational videos like Vox": https://kapwing.com/resources/how-to-make-informational-videos-like-vox
37. Fast Company on Vox video: https://www.fastcompany.com/40575395/voxs-netflix-ambitions-are-just-the-beginning
38. The Explainers, "How Phil Edwards makes attention-getting videos": https://theexplainers.substack.com/p/making-the-trivialnontrivial-how
39. Our World in Data, "Redesigning our interactive data visualizations": https://ourworldindata.org/redesigning-our-interactive-data-visualizations
40. Digiday, "How Bloomberg's graphics team visualizes the news": https://digiday.com/media/bloomberg-graphics-team/
41. OpenNews Source, "Bloomberg's DataView": https://source.opennews.org/articles/bloombergs-dataview/
42. Brian McManus / Real Engineering (Wikipedia): https://en.wikipedia.org/wiki/Brian_McManus_(YouTuber)
43. vidIQ, neo (@neoexplains) channel stats: https://vidiq.com/youtube-stats/channel/@neoexplains/index.md
44. Nieman Lab on Johnny Harris / NewPress (2026): https://niemanlab.org/2026/03/with-newpress-iz-and-johnny-harris-incubate-video-journalism-for-the-creator-era
45. Brown CS100 guest lecture on chart labelling **[weak]**: https://cs.brown.edu/courses/cs100/lectures/guests/kateMiller.pdf
46. Datawrapper, "What to consider when using text in data visualizations": https://www.datawrapper.de/blog/text-in-data-visualizations
