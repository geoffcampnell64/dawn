# Thumbnail round 1: research, eight concepts, Midjourney V9 prompts (15 Dec 2026)

For Geoff. Scope: the thumbnail image (Midjourney V9, run by Geoff) and the type we add on top in code. Titles are a separate round; section 6 shows how each image pairs with a title instead of repeating it.

**Inputs read:** docs/packaging/brief.md, docs/01_brief.md, docs/03_look_bible_v0.md, docs/midjourney_prompts_batch4.md, docs/02_decisions.md (coin rule), docs/research_ai_visual_tells.md (section B), motion/src/lib/theme.ts (film typefaces), the coin check renders, and five frames of `Dawn_20261215_0711_720p.mp4` at 960 px (30, 600, 1300, 1900, 2500 s).

**Caveat on sources:** web pages could not be opened in this session (the network blocks direct fetches), so the research below rests on search-result summaries. Midjourney V9 launched on 9 December 2026; what is known about it comes from launch coverage, not Midjourney's own V9 docs. Check the parameter notes in section 3 against docs.midjourney.com before the first run.

---

## 1. Summary

| | |
|---|---|
| Top pick | **7. The unfinished bridge**: two half-arches reaching across a gorge at dawn, a glowing gap between them. It is the film's real hook (the gap between the two crossovers, "when we can design far more than we can build") as one image. |
| Top 4 for the audience test | 7 The unfinished bridge · 1 Still in the air (the film's coin at dawn) · 5 Robots build a telescope · 2 The people we love (two figures and the coin) |
| Type | Archivo (the film's narrator face), wide and heavy, all caps, 2 to 4 words, paper white with one word in human gold, left side only |
| Biggest things Geoff may not know | The film's mostly-black look vanishes into YouTube's dark theme; the duration badge covers about a fifth of the frame at sidebar size; Midjourney must never draw the coin (it is the Blender asset, composited); words like "poster", "cover" or "title" in a prompt invite fake lettering, and V9 is now better at drawing text, so it adds it more readily |

---

## 2. Research findings (with sources)

### 2.1 What makes a thumbnail work at small sizes

| Finding | What it means for us | Source |
|---|---|---|
| Thumbnails show at many sizes, from about 168 x 94 in the suggested sidebar to full width on a TV. The sidebar is the hardest test: if it works there it works everywhere. | Design for 168 px wide first. Check at 168 and at about 360 px (phone feed). | [Safe zone guide](https://youtube-thumbnail-preview-tool.pages.dev/youtube-thumbnail-safe-zone-guide.html), [Toptal](https://www.toptal.com/creator/post/thumbnail-for-youtube-guide) (test at about 120 x 90) |
| One focal point: decide what the eye lands on first. Strong subject-to-background contrast; if the subject does not separate from the background, the thumbnail disappears in the feed. | One subject, a clear value step (dark against light or the reverse), not a busy scene. | [Metricool](https://metricool.com/10-ways-to-enhance-your-youtube-thumbnails/), [vidIQ 2026 tips](https://vidiq.com/blog/post/youtube-thumbnail-tips/) |
| The duration badge sits bottom-right and hides whatever is there. Guides say keep about 15 to 20% of that corner clear (one gives about 250 x 100 px at 1280 x 720) and stay about 10% in from every edge. | Nothing meaningful bottom-right. Our badge reads "43:34". | [Thematic](https://hellothematic.com/?p=272980), [Wild and Free Tools](https://wildandfreetools.com/blog/youtube-thumbnail-safe-zone-guide/) |
| Text: most advice says 2 to 5 words; vidIQ's 2026 breakout study found a median of five words of overlay text. Text should add to the title, not repeat it; in one sample of 217 text-bearing thumbnails, 74.7% did not mostly repeat their title. | 2 to 4 words, complementary to the title. | [vidIQ study (July 2026)](https://vidiq.com/research/youtube-thumbnail-study/), [OverseerOS](https://www.overseeros.com/blog/youtube-thumbnail-text-vs-title-study), [Lowerstreet](https://lowerstreet.co/blog/podcast-youtube-thumbnail) |
| Bold, thick sans-serif type; bigger words won 85 of 100 creator head-to-heads; higher contrast won 61 of 100. These were creator votes, not real clicks. | Big, heavy type; a clear tonal step behind it. | [Thematic](https://hellothematic.com/?p=272980), [CollabPals](https://www.collabpals.com/research/youtube-thumbnail-tests) |

### 2.2 Faces versus objects

| Finding | Source |
|---|---|
| vidIQ (500 breakout thumbnails, 2026): a human face in 69% of all, 80% of the top 50. This is correlation among winners, not a causal test. | [vidIQ](https://vidiq.com/research/youtube-thumbnail-study/) |
| 1of10 (over 300,000 viral 2025 videos): faces perform about the same as no faces overall; it depends on niche and channel size, and the lift helped mainly large channels. | [Search Engine Journal](https://www.searchenginejournal.com/do-faces-help-youtube-thumbnails-heres-what-the-data-says/563944/) |
| Netflix: recognisable characters and complex emotion help, and images with more than three people do much worse, because faces are hard to read at thumbnail size. | [Netflix, "The power of a picture"](https://about.netflix.com/en/news/the-power-of-a-picture) |
| Object-led thumbnails work when the subject is the star. | [vidIQ types](https://vidiq.com/blog/post/types-youtube-thumbnails/) |

**For this film:** the brief bans shocked faces, the channel is not built on Geoff's face, and generated faces are the strongest AI tell. So lead with objects and places, and bring the human in as a small figure for scale (look bible) or as a figure seen from behind. Test one human-led concept (no. 2) against the object-led ones rather than assume.

### 2.3 Colour against YouTube's light and dark themes

- YouTube's dark theme background is #0F0F0F, very dark but not pure black ([9to5Google](https://9to5google.com/2022/10/26/new-dark-youtube-gallery/)). The light theme is white.
- **What follows (my inference):** the film's look is deep blacks and one hard light (look bible). A thumbnail that is black on two or more edges loses its outline in the dark theme and reads as a hole with a small object in it (the coin frame at 30 s is exactly this: a dark disc on black). A thumbnail with a white or very pale sky loses its outline in the light theme.
- **Rule for every concept:** mid-tone edges. A dawn sky (deep blue at the top, warm at the horizon) is ideal: it is darker than the white theme and lighter than the dark one, and it carries the film's colour axis by itself. Where black space is unavoidable (orbit, the Moon), keep a bright object or the lit Earth touching an edge.

### 2.4 Premium documentaries and film posters: technology without cliché

- **What to avoid:** the Better Images of AI guide lists the stock clichés: white humanoid robots, glowing brains, descending code, blue circuitry. Its tests for a good image are honesty, humanity, necessity and specificity ([guide PDF](https://blog.betterimagesofai.org/wp-content/uploads/2023/02/Better-Images-of-AI-Guide-Feb-23.pdf)). Our own research adds the "Midjourney look": glossy over-rendered surfaces, a rim light on everything, volumetric fog, teal and amber on every shot (docs/research_ai_visual_tells.md, tell 14).
- **What works in posters:** reduce the film to one image and use negative space as the main tool; leave room for the title inside the picture ([Adobe](https://www.adobe.com/express/learn/blog/20-minimalist-movie-poster-examples), [Creative Bloq on The Digger](https://www.creativebloq.com/design/poster-design/the-digger-poster-design-strikes-graphic-design-gold)). Critics praise sci-fi posters that break the composited-collage norm and go back to one bold idea ([Space.com](https://www.space.com/entertainment/space-movies-shows/modern-sci-fi-movie-posters-usually-suck-but-supergirl-shows-that-it-doesnt-have-to-be-that-way), [Creative Bloq on Alien: Romulus](https://www.creativebloq.com/news/alien-romulus-film-poster)).
- **Science channels:** analyses of Veritasium describe curiosity held in check by honesty, and clear words that stay legible small; Kurzgesagt's thumbnails match the film's own style, so the click promises the look you get ([alici.ai analysis](https://alici.ai/blog/youtube-thumbnail-formulas-get-clicks-veritasium), [Descript](https://descript.com/blog/article/7-proven-thumbnail-designs-for-higher-clickthrough-rates)). These are third-party analyses, not statements by the channels.
- **Honesty is also YouTube's own advice:** thumbnails and titles should accurately represent the video, or viewers leave and discoverability suffers ([YouTube Help](https://support.google.com/youtube/answer/12340300), [YouTube blog](https://blog.youtube/news-and-events/thumbnails-your-videos-billboard-on/)).
- **YouTube judges by watch time, not clicks:** Test & Compare tests up to three thumbnails and picks the winner by watch-time share ([YouTube Help](https://support.google.com/youtube/answer/13861714)); title and thumbnail A/B testing is now open to all creators ([YouTube Help](https://support.google.com/youtube/answer/16391400), [SEJ](https://www.searchenginejournal.com/youtube-title-a-b-testing-rolls-out-globally-to-creators)). A misleading thumbnail that wins clicks but loses viewers loses the test. Honesty and performance point the same way.

### 2.5 Midjourney V9 for photoreal key art

| Point | Detail | Source |
|---|---|---|
| Launch | V9 became the default model on 9 Dec 2026. It is a new base model with live prompt previews, an opt-in Thinking mode, and a single 4K upscaler that replaces the Subtle and Creative upscalers. | [WaveSpeed](https://wavespeed.ai/blog/ai-news/midjourney-v9-whats-new-and-api/), [MindStudio](https://www.mindstudio.ai/blog/midjourney-v9-release), [AI Bacon](https://aibacon.net/posts/midjourney-v9-default-live-preview-thinking-mode-4k-upscaler-dec-9.html), [MLQ](https://mlq.ai/news/midjourney-moves-users-to-v9-with-a-thinking-mode-and-4k-upscaler/) |
| 4K | The upscaler outputs 4096 px on the long edge (about 2.5 GPU minutes, per one report). For 16:9 that is about 4096 x 2304: crop and resize to 3840 x 2160. | [Pillitteri](https://pasqualepillitteri.it/en/news/42722/midjourney-v9-thinking-mode-4k-upscaler-live-preview), [freakyjolly](https://freakyjolly.com/midjourney-v9-guide/) |
| Carried over | `--sref`, stylize, chaos, raw mode and seeds carry over from V8.2. | [WaveSpeed](https://wavespeed.ai/blog/ai-news/midjourney-v9-whats-new-and-api/) |
| Dropped | Omni Reference (`--oref`) and multi-prompts with `::` weights were dropped. Don't use `::` in our prompts. | [WaveSpeed](https://wavespeed.ai/blog/ai-news/midjourney-v9-whats-new-and-api/) |
| Thinking mode | Opt-in (a toggle, or `--thinking` per launch coverage); spends more compute reading complex prompts; costs more. Testers sometimes preferred plain mode for simple prompts. | [MLQ](https://mlq.ai/news/midjourney-moves-users-to-v9-with-a-thinking-mode-and-4k-upscaler/), [Pillitteri](https://pasqualepillitteri.it/en/news/42722/midjourney-v9-thinking-mode-4k-upscaler-live-preview) |
| Prompts | Prompts can be up to about four times longer than V8.2. | [Pillitteri](https://pasqualepillitteri.it/en/news/42722/midjourney-v9-thinking-mode-4k-upscaler-live-preview) |
| Text | V9 draws legible, correctly spelled text far more reliably. So it will add text more willingly when a prompt hints at it: block it. | [MindStudio](https://www.mindstudio.ai/blog/midjourney-v9-release) |
| Photoreal settings (V8 guidance, assumed to carry over) | `--style raw` with low stylize (50 to 150) for photorealism; high stylize looks artificial; `--no` is followed more reliably than in older versions; composition adapts to the aspect ratio, so set it from the first grid. | [MindStudio V8](https://www.mindstudio.ai/blog/how-to-get-best-results-midjourney-v8), [Midjourney parameter list](https://docs.midjourney.com/docs/parameter-list) |
| YouTube upload | YouTube recommends 16:9; minimum width 640 px. Desktop uploads now take thumbnails up to 50 MB (4K); phone uploads may still be capped at 2 MB. | [YouTube Help](https://support.google.com/youtube/answer/72431), [The Tech Outlook](https://www.thetechoutlook.com/news/apps/youtube-creators-can-now-upload-4k-thumbnails-up-to-50mb) |

---

## 3. What Geoff may not know (the designer's checklist)

### 3.1 Legibility at 168 px

- At 168 px wide, one thumbnail pixel is about 23 px of a 3840 px master (7.6 px at 1280). A subject smaller than about a quarter of the frame height becomes a smudge. **Focal subject: at least 30% of frame height.**
- Fine detail disappears. The coin's relief (the hand and sphere, the skulls) is invisible at 168 px; only "a bright disc" survives. Tiny people survive only as a single dark or bright stroke. **Shapes and value carry the image; detail is a reward at full size.**
- Type: at 94 px tall, letters need a cap height of at least about 11 px to be readable. That is **12 to 14% of the frame height** (90 to 100 px caps on a 1280 x 720 canvas).
- **Squint test:** blur the thumbnail (Gaussian, about 3 px at 168 wide). If you can still say what it is and where to look, it works.

### 3.2 The 16:9 frame and what covers it

Frame map, in % of width and height so it holds at 1280 x 720 and at 3840 x 2160:

| Zone | Where | Rule |
|---|---|---|
| Duration badge | bottom-right, x 75 to 100%, y 78 to 100% | Nothing meaningful. The badge is a fixed pixel size, so at 168 px it covers proportionally more (my estimate: about a fifth of the width), far more than on a phone. |
| Watched-progress bar | bottom 4% | Returning viewers see a red bar here. Nothing that relies on the bottom edge. |
| Hover icons (desktop) | top-right, x 85 to 100%, y 0 to 30% | "Watch later" and "Add to queue" appear on hover. No type here. |
| Edge margin | 5% on every side | Nothing important touches an edge. |
| **Type zone** | **left, x 6 to 46%, y 10 to 62%** | All code-added type lives here. The prompt must leave this area calm (sky, black space or soft shadow). |
| **Focal zone** | **centre to right, x 40 to 85%, y 10 to 72%** | The subject goes here, clear of the badge. |

- Midjourney's 16:9 grids are close to 16:9 but not always exact. After the 4K upscale, centre-crop to exactly 16:9, then resize to 3840 x 2160.
- **The feed plays the film.** On phones the home feed plays videos inline (muted, with captions) and desktop shows previews on hover. The opening seconds act as a second thumbnail: check that the cold open reads muted, with captions on.

### 3.3 Safe space for the code-added type

- Ask for negative space in plain, concrete words and say where: "the left third is open, calm sky". Midjourney centres subjects unless told otherwise.
- Avoid prompt words that summon lettering: "poster", "movie poster", "key art", "cover", "title", "headline", "thumbnail", "YouTube", "magazine". Describe a **photograph** instead.
- Put "text, letters, words, logo, watermark, signage" in `--no` every time. V9's better text rendering makes this more important, not less.
- Leave a little detail in the type zone (a soft gradient, faint texture) rather than flat black or flat white: flat areas look pasted-on once type sits on them.

### 3.4 Avoiding AI tells

| Tell | How we avoid it |
|---|---|
| Hands and faces | No hands in any hero area. People appear small, in silhouette, or from behind. The coin's hand is Blender relief, so it is safe. |
| Fake text | `--no` text, letters, signage; ask for blank surfaces; we add all words in code. Zoom to 200% on every panel, screen and hull before keeping a grid. |
| Plastic sheen, the "Midjourney look" | `--style raw`, stylize 75 or lower, "documentary photograph", "natural colour"; no "cinematic", "epic", "8k", "hyper-detailed", "volumetric". The film's single grade and grain pass go on in code afterwards. |
| Impossible machines | A reality brief for every technology concept (below); check joints, cables, cable stays, scale against people, one sun, one shadow direction. |
| Stars in daylight space | Real photos of sunlit hardware show no stars: `--no stars` in every orbital prompt. |
| Generic AI-video tropes | No humanoid robots with faces, glowing brains, circuit-board cities, blue code, "the robot hand touching the human hand". |

### 3.5 The coin and the colour rules

- **The coin is one Blender asset, reused, never regenerated (house rule, docs/02_decisions.md).** Midjourney must never draw a coin: it would invent a different design and fake lettering on it. For coin concepts, Midjourney makes the **plate** (the landscape, with an empty area where the coin goes), Blender renders the coin to match the plate's light, and we composite in code. A coin floating against sky needs no contact shadow, so this is a simple, reliable composite.
- To match the light in Blender, read three things off the plate: the sun's direction (from the shadows), its height (from shadow length) and its colour (warm gold at dawn, about 3000 K), plus a cool sky fill from above. Spin blur on the milled edge only if the coin is meant to be turning.
- **Show heads** (the hand offering the sphere of light): the thumbnail promises the best case, and that is what the film shows. Tilting the coin 20 to 30 degrees shows its thickness and the milled edge, so it reads as a coin in the air, not a flat disc. The skulls stay in the film.
- **Crypto risk:** a big metal coin on YouTube is read first as a crypto or finance video. The type, the dawn landscape and the steel (not gold) finish must cancel that. This is the main thing to watch for in the audience test.
- **Colour axis:** human = warm orange and gold; machine = cool teal and steel. Dawn does this by itself: warm light on the horizon and on people, cool shadow on steel. Don't grade the whole frame teal and amber (that is the Midjourney look); let the light do it.

### 3.6 Honesty and pairing with the title

- Each concept below names where its subject appears in the film. Metaphors (the bridge) are acceptable when they picture a claim the film makes, but they don't show footage from it; say so to yourself before choosing.
- Forecasts stay forecasts: no type that states a date as fact ("AGI IN 2028"). Use the film's own framing: "the best case", "if it lands well", "the 12-year gap".
- The coin-flip odds are the view of "several of the researchers who have studied it longest", not a measured fact. "50/50" as thumbnail type would overstate it; leave the odds to the title or the film.
- **The pair, not the twin:** the title says what the film is; the thumbnail shows the feeling or the twist and its 2 to 4 words add one fact the title doesn't. If the title says "coin flip", the thumbnail should not say it again (section 6).

---

## 4. Shared Midjourney settings (applies to every prompt below)

| Setting | Value | Why |
|---|---|---|
| Aspect ratio | `--ar 16:9` | YouTube's frame. Since V8, composition is built for the ratio, so set it from the first grid. |
| Raw | `--style raw` | Turns down Midjourney's house beauty filter: less plastic sheen, more like a photograph. Same as your plates. |
| Stylize | `--s 75` | Between your plate setting (50, documentary) and the default (100). Key art can take a little more polish than a B-roll plate. If it looks glossy, go to 50; if flat and grey, 120. |
| Chaos | `--chaos 15` on the first grid only | More variety in layout on the first pass. Drop it (0) once a grid has the right composition, and vary from that image. |
| Negative | `--no text, letters, words, logo, watermark, ...` plus concept-specific words | Blocks lettering (V9 now draws it eagerly) and the things the model drifts back to. |
| Thinking mode | On for concepts 2, 5, 6 and 7 (several elements in set positions); off for the rest | It reads complex layouts better, but costs more and is not better for simple scenes. Use the toggle; I left the flag out of the prompts so they paste cleanly whatever the syntax turns out to be. |
| Personalization | Off | Your profile may pull it toward images you liked for other reasons. Keep it neutral for key art. |
| Style reference | Optional: `--sref` a frame from the film with `--sw 50` | Only if the grade drifts badly. The house method is one grade pass in code over everything, so try without it first. |
| Upscale | V9 4K upscaler on the one pick | 4096 px long edge. We centre-crop to exactly 16:9, resize to 3840 x 2160, grade, add grain, composite the coin (where used), set the type, export JPEG about quality 90 (desktop upload; keep a 1280 x 720 copy under 2 MB for phone uploads). |
| Batch | Four grids per concept at most, then pick | Make 4, pick 1, then two or three "vary (subtle)" runs on that pick. |

Prompt-writing rules carried over from batch 4: the distinctive subject goes first (the opening words carry most weight); describe what is there, not what isn't (no "not a ..." in the prompt; use `--no`); say where things sit in the frame.

---

## 5. The eight concepts

Frame positions are in % of width (x) and height (y), from the top-left.

### Concept 1 · Still in the air (the film's coin at dawn)

| | |
|---|---|
| **Idea** | The film's coin hangs in the sky above a vast empty salt flat at first light, heads toward us, catching the dawn. |
| **Why it earns the click honestly** | It is the film's own recurring image (cold open, end of Parts One and Two, the close), and the film ends with "the coin is still in the air". No other channel has this coin. |
| **Focal point and scale** | The coin, right-centre: centre about x 66%, y 38%; diameter about 46% of frame height. Tilted 25 degrees so the milled edge shows a bright crescent. One tiny figure on the horizon under it (x 70%) for scale. |
| **Light and colour** | The sun just below the horizon on the right. Warm gold band along a low horizon (y 70%); sky graded to deep blue at the top; salt in cool blue shadow. The coin's steel takes a warm rim on the sun side and the cool sky on top: machine steel, human dawn. |
| **Type space** | Left third of sky, x 6 to 42%, y 12 to 55%. |
| **At 168 px** | A bright disc on a blue-to-gold gradient over a pale strip. Very clear shape, strong value step, edges mid-tone on both themes. The figure disappears, which is fine. |
| **Risks** | Reads as crypto or finance; a coin alone says "chance" but not "superintelligence", so the type must do that work. Midjourney may add a sun disc, moon or a coin of its own (blocked by `--no`). |

**Reality brief**
1. A real salt flat at civil dawn (Bonneville, Utah, or Salar de Uyuni, Bolivia): flat white crust in polygon cracks, a dead-level horizon, sky clear blue overhead and amber at the horizon, long faint shadows.
2. A person 300 m away stands about 1 to 2% of frame height; the sun direction lights the coin's right edge and the figure's right side.
3. The coin is the film's Blender asset (brushed steel, milled edge, heads: a hand offering a radiant sphere), rendered with the plate's sun direction and colour and composited in code.

**Prompt (plate; the coin is added afterwards)**
`documentary landscape photograph of a vast empty salt flat at dawn, a dead-level horizon low in the frame, the sun just below the horizon on the right so a thin band of warm amber and gold light glows along it, the sky above clear and graded from soft gold near the horizon to deep clear blue at the top, the white salt crust in the foreground in cool blue shadow with faint polygon cracks leading to the horizon, one very small distant person standing on the salt at the right of centre, seen in silhouette, the whole upper half of the frame is open empty sky, the left third is calm clear sky, no clouds, 50mm lens at knee height, deep focus, natural colour, quiet and still --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, words, logo, watermark, coin, moon, planet, sun disc, lens flare, clouds, birds, reflections of the sun, people in the foreground`

- `--no coin, moon, planet, sun disc`: keeps the sky empty for our Blender coin; a visible sun would compete with it.
- "deep focus": the salt texture stays crisp, which helps the composite look photographed, not pasted.

**Variation prompt (orbital dawn plate for the same coin)**
`realistic astronaut photograph of orbital sunrise from low Earth orbit, the curved limb of the Earth across the bottom quarter of the frame rising gently from left to right, the atmosphere a razor-thin band of layered colour along the limb, deep orange and red at the bottom, then gold, white and a thin bright blue fading to black, the sun just below the limb at the far right so the band there glows brightest, the night side of the Earth below still dark with scattered warm city lights, black space above with no stars, the upper two thirds of the frame is empty black space for most of its width, natural colour, 24mm lens --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logo, watermark, stars, moon, coin, planets, lens flare streaks, spacecraft, window frame`
Note: real-first applies here. NASA's astronaut photography archive (public domain) has many orbital sunrises; a real one may beat any generation. In this version the coin hangs in black space, lit from the limb, so check the dark-theme edge problem (section 2.3): keep the limb's glow touching both side edges.

---

### Concept 2 · The people we love

| | |
|---|---|
| **Idea** | An adult and a child, seen from behind on a ridge at first light, look out over a valley being quietly built out; high in the dawn sky, the coin. |
| **Why it earns the click honestly** | It is the film's last line ("the people I love will live through the next fifteen years, and so will the people you love") and its subject: the build-out (Parts Four and Five) and the coin still in the air. |
| **Focal point and scale** | The two silhouettes, left of centre (x 26 to 40%), from the bottom edge up to about y 42%; adult head at about one third of frame height. The coin upper right of centre (x 68%, y 24%), diameter about 20% of height. |
| **Light and colour** | Sunrise at the right horizon. Warm rim on the figures (human), the valley in cool blue mist with the cool glint of panels and steel towers (machine). |
| **Type space** | Top-left sky above the figures, x 6 to 46%, y 8 to 34% (one line, or two short lines). |
| **At 168 px** | Two dark upright shapes against a bright horizon, and a small bright disc. The human read is instant, the valley detail is lost. |
| **Risks** | Stock-photo sentiment (a "family at sunset" ad). Hands: keep arms down, no hand-holding. Midjourney may turn the figures to face camera (blocked). Coin small at 168 px (about 19 px). The most crowded of the eight. |

**Reality brief**
1. A real upland ridge over a working valley (for example the Ebro valley in Spain or California's Central Valley): rows of single-axis-tracker solar panels, a 400 kV line on lattice towers, a factory under construction with two tower cranes.
2. At sunrise, mist sits in the valley; panels face east and catch the light; cranes are idle at dawn (no loads hanging).
3. The coin is the Blender asset, composited small and high, lit from the same sun.

**Prompt (plate; the coin is added afterwards)**
`documentary photograph from behind of two people, an adult and a child of about eight, standing side by side on a grassy ridge at first light, both seen from behind in dark silhouette with arms relaxed at their sides, placed left of centre with the adult's head about one third of the way down the frame, looking out over a wide valley below, in the valley a quiet modern landscape: long rows of solar panels catching the first light, a high-voltage transmission line on steel lattice towers, two idle tower cranes beside a half-built factory, thin morning mist lying in the valley, the sun just rising at the far right horizon, warm gold rim light on the two figures, the sky clear and graded from warm gold at the horizon to deep blue at the top, the upper part of the sky is empty, 35mm lens, natural colour, hopeful and still --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logo, watermark, faces, holding hands, pointing, coin, moon, birds, drones, robots, lens flare, sun disc`

**Variation prompt (city rooftop)**
`documentary photograph from behind of an adult and a child of about eight sitting side by side on a flat city rooftop at first light, seen from behind in dark silhouette with arms relaxed, placed left of centre, looking out over a wide city below in blue morning haze with a few tower cranes, a new low data centre with rooftop cooling units on the edge of town and a river, the sun just rising at the far right horizon, warm gold rim light on the two figures, the sky clear and graded from gold at the horizon to deep blue at the top, the upper part of the sky is empty, 35mm lens, natural colour --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, signage, logo, watermark, faces, holding hands, pointing, coin, moon, birds, drones, lens flare, sun disc`

---

### Concept 3 · The data centre at dawn

| | |
|---|---|
| **Idea** | A vast new data-centre campus on a plain at sunrise: the machines' first crossover, seen from the air. |
| **Why it earns the click honestly** | Part Four (L91 to L93): AI's limit in the 2030s is electricity, and the early build-out runs on gas turbines beside the data centres. The image shows exactly that, including the uncomfortable part. |
| **Focal point and scale** | The sunrise point on the horizon (x 70%, y 38%) and the long bright roof lines leading to it from the lower left. Halls fill x 20 to 75%, y 45 to 90%. A tiny pickup on a road for scale. |
| **Light and colour** | Low warm sun raking across grey roofs; cool white perimeter lights still on; gas-turbine plumes catch the warm light. |
| **Type space** | Sky, top-left, x 6 to 46%, y 8 to 34%. |
| **At 168 px** | Weak: "industrial site at sunrise". Parallel lines and a bright horizon, but no single object. |
| **Risks** | Generic, cold, a little ominous; data centres are a stock AI image now. Midjourney adds glowing windows and neon (data halls have none). Fake signage on buildings. |

**Reality brief**
1. A hyperscale campus like those in Abilene, Texas, or Memphis, Tennessee (where on-site gas turbines power the halls): long single-storey windowless halls, rooftop rows of dry coolers with round fans, container generator yards, an on-site substation.
2. Gas power arrives as rows of trailer-mounted or aero-derivative turbines with short stacks; at dawn their exhaust shows as heat shimmer and thin plumes.
3. People are few: security and technicians in hi-vis; vehicles are pickups. No glowing windows, no screens outdoors.

**Prompt**
`aerial documentary photograph at first light of a vast new hyperscale data centre campus on flat open prairie, four long identical windowless grey data halls in parallel running diagonally from the lower left toward the centre, their flat roofs lined with long rows of cooling units with round fans, a high-voltage substation with transformers and steel gantries beside them, a row of gas turbine generator units with short exhaust stacks giving off thin pale plumes that catch the sunlight, cool white security lights still on along the perimeter roads, the sun just rising on the far flat horizon at the right of centre, warm gold light raking across the roofs with long shadows, a clear sky graded from gold at the horizon to deep blue at the top, the upper left of the frame is open sky, one small pickup truck on a road for scale, 50mm lens from about 150 metres up, natural colour --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, signage, watermark, glowing windows, neon, holograms, circuit patterns, people in the foreground, lens flare, sun disc`

**Variation prompt (ground level, one person)**
`documentary photograph at first light between two long windowless grey data centre halls, one-point perspective down a straight service road to the horizon where the sun is just rising, rows of rooftop cooling units silhouetted along both roof lines, cool white wall lights still on, one technician in an orange hi-vis jacket and white hard hat walking away from camera in the middle distance, small in the frame, warm low light along the road and cool blue shadow on the walls, the left third of the sky is calm, 35mm lens at eye level, natural colour --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, signage, watermark, glowing windows, neon, screens, lens flare, sun disc`

---

### Concept 4 · A star in a ring (fusion)

| | |
|---|---|
| **Idea** | Inside a fusion reactor during a pulse: a soft pink-violet ring of plasma floating in a dark, tiled doughnut chamber. |
| **Why it earns the click honestly** | Part Four's end (L101): fusion is the longer-term prize, AI already steers plasma, superintelligence designs the magnets and materials. The image is what real tokamak cameras record. |
| **Focal point and scale** | The plasma ring, curving from centre to right (x 40 to 95%, y 20 to 75%), brightest on its outer edge. |
| **Light and colour** | Only the plasma's light. Pink and violet are off the film's warm/cool axis, but that is the real colour (hydrogen and deuterium light) and it is rare in the feed, so it stands out on both themes. |
| **Type space** | Dark tiled wall on the left third, x 6 to 40%, y 12 to 60%. |
| **At 168 px** | A glowing curved band on dark: reads as "energy", not clearly as "fusion". |
| **Risks** | Midjourney turns plasma into sci-fi lightning or a portal. Fusion is a small part of a 43-minute film, so this overweights it (a soft honesty risk). Dark frame edges in the dark theme. |

**Reality brief**
1. Tokamaks (JET and MAST-U in Culham, England; SPARC under construction in Devens, Massachusetts, due around 2027) are doughnut chambers lined with dark tungsten or graphite tiles, with round diagnostic ports.
2. Visible-light cameras inside show plasma as a faint, translucent pink-violet glow, brightest at the edge and where it touches the divertor at the floor; the hot core emits almost no visible light.
3. Nobody is in the hall during a pulse; the view is a camera's.

**Prompt**
`scientific camera photograph from inside a tokamak fusion reactor chamber during a plasma pulse, a wide-angle view along the inside of the doughnut-shaped chamber curving away to the right, the walls lined with neat rows of dark grey tungsten and graphite tiles and round diagnostic ports, a translucent soft glowing ring of pink and violet plasma floating in the middle of the chamber and following its curve, brightest along its outer edge and where it meets the divertor at the floor, the hot core transparent and dim, the rest of the chamber deep in shadow, the left third of the frame is dark tiled wall, no people, like fast visible-light camera footage from the MAST spherical tokamak, slight sensor noise, natural colour --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, watermark, lightning, sparks, fire, flames, energy beams, portal, people, hands, glowing blue circuitry`

**Variation prompt (the machine being built, with a person for scale)**
`documentary photograph inside a fusion research hall, a compact tokamak under assembly: a ring of tall D-shaped superconducting magnet coils in stainless steel cases standing around a dark vacuum vessel, scaffolding on one side, an overhead bridge crane with nothing hanging from it, one engineer in orange coveralls and a white hard hat standing at the base for scale, small in the frame, cool white high windows and work lights, warm light on the engineer, the tokamak fills the centre and right, the left third is a calm grey hall wall in soft shadow, 24mm lens at eye level, natural colour --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, signage, watermark, glowing plasma, sparks, robots, suspended loads, people under loads`

---

### Concept 5 · Robots build a telescope

| | |
|---|---|
| **Idea** | In orbit, a white robot arm sets one gold hexagon into a giant, two-thirds-finished honeycomb mirror, Earth's thin blue edge below. |
| **Why it earns the click honestly** | The Ending (L143): "Robots assemble telescopes in orbit large enough to study the air of planets around other stars." It shows the wonder the film builds toward, and robots doing work, without a humanoid in sight. |
| **Focal point and scale** | The gold honeycomb, right half (x 45 to 95%, y 10 to 80%), three-quarter view; the arm enters from the lower left carrying one segment toward a gap at about x 50%, y 40%. |
| **Light and colour** | One hard sun from the upper right; warm gold mirror (ambition, human-made) against the cool white arm (machine) and black space; the thin blue limb along the bottom. |
| **Type space** | Black space top-left, x 6 to 42%, y 8 to 45%. |
| **At 168 px** | The gold honeycomb is one of the most recognisable shapes in science imagery and holds up tiny: a warm, patterned shape on black, plus a white diagonal (the arm). |
| **Risks** | Reads as "a space video" or a Webb documentary. Dark top-left (needs the gold and the limb to carry the edges). Midjourney adds stars, astronauts or a sci-fi ship (blocked). The arm's joints must be plausible. |

**Reality brief**
1. Webb's mirror is 18 gold-coated beryllium hexagons, each 1.32 m, unfolded rather than assembled; NASA studies of larger telescopes (the Habitable Worlds Observatory, in-space assembly) assume robotic assembly of segments onto a truss backplane.
2. The real robot arms in orbit are Canadarm2 (17 m, seven joints, latching end-effectors that grip grapple fixtures) and Dextre; they move slowly and hold parts by fixtures, never by the mirror face.
3. Sunlit hardware in orbit: hard light, black shadows, no stars visible, no glow.

**Prompt**
`realistic photograph in Earth orbit of a giant segmented space telescope mirror under construction, dozens of hexagonal mirror segments coated in gold fitted edge to edge into a huge honeycomb dish on a dark truss backplane, about two thirds finished with a few empty hexagonal gaps along one edge, the mirror fills the right half of the frame in three-quarter view, a long white robotic arm with two booms, an elbow and a wrist reaches in from the lower left holding one gold hexagonal segment by a grapple fixture on its back and lining it up with an empty gap, hard single sunlight from the upper right with crisp black shadows, warm reflections across the gold, the thin blue curve of the Earth's limb along the bottom edge, black space above with no stars, the upper left of the frame is empty black space, sharp engineering detail like NASA photographs of the James Webb Space Telescope mirror and the space station robotic arm --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, flags, watermark, stars, nebula, astronauts, people, lens flare, light beams, sci-fi spaceship`

**Variation prompt (the mirror reflects the Earth)**
`realistic photograph in Earth orbit looking across the face of a giant segmented space telescope mirror under construction, gold hexagonal segments fitted edge to edge into a huge honeycomb filling the right two thirds of the frame, the blue and white Earth reflected in the gold segments, a few hexagonal gaps where segments are missing, a long white robotic arm with two booms and a wrist holding the next segment by its grapple fixture above a gap, hard sunlight from the right, crisp shadows, black space with no stars at the upper left, sharp engineering detail, natural colour --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, flags, watermark, stars, nebula, astronauts, lens flare, light beams`

---

### Concept 6 · Building on the Moon

| | |
|---|---|
| **Idea** | At the lunar south pole, a construction robot sinters a landing pad from moon dust while the Earth hangs low on the horizon. |
| **Why it earns the click honestly** | Part Five ends on the Moon: robots building where people can't yet. The image shows real, funded construction methods. |
| **Focal point and scale** | The Earth, a bright crescent low above the horizon at x 64%, y 32%, about a fifth of the frame wide (a long lens makes it that big); the robot below it, x 50 to 72%, y 48 to 75%. |
| **Light and colour** | Sun very low on the left: extreme long black shadows across grey regolith; the Earth lit on its left side by the same sun; black sky. Cool machine grey, the Earth the only colour. |
| **Type space** | Black sky, top-left, x 6 to 42%, y 8 to 40%. |
| **At 168 px** | A bright blue-white crescent over a grey band: reads as "Moon and Earth", but the robot is lost. |
| **Risks** | Generic space art; domes and sci-fi bases creep in; Earth too big or lit from the wrong side (the commonest error); dark edges. |

**Reality brief**
1. At the lunar south pole (the Artemis landing region) the sun stays within a few degrees of the horizon, so shadows are extremely long; the Earth stays fixed low near the horizon (no "Earthrise" from a fixed spot) and looks about 2 degrees wide, four times the Moon's size from Earth.
2. Real construction projects: NASA-funded laser or microwave sintering of regolith into landing pads (ICON's Project Olympus), excavators with counter-rotating bucket drums (NASA's RASSOR), wheeled rovers; landers stand on four or more legs.
3. No air: no haze, no dust clouds hanging, black sky, no stars in a sunlit exposure.

**Prompt**
`telephoto photograph on the Moon near the lunar south pole, the sun very low on the left horizon casting extremely long sharp black shadows across grey regolith, right of centre a squat six-wheeled construction robot with a boxy grey body and a gantry arm sintering a large circular landing pad of fused darker regolith in neat concentric rings, a small rover with a bucket drum hauling regolith in the middle distance, a tall landing spacecraft standing on its legs on the far horizon, the Earth low above the horizon right of centre, a bright blue and white crescent about one fifth of the frame wide, lit on its left side by the same low sun, black sky with no stars, no atmosphere and no haze, the upper left of the frame is empty black sky, 200mm lens, crisp realistic NASA mission photograph --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, flags, watermark, astronauts, stars, glowing lights, domes, sci-fi city, lens flare, dust clouds, full Earth`

**Variation prompt (the far-side radio telescope, at night)**
`photograph on the far side of the Moon during the lunar night, two small six-wheeled rovers laying out long straight lines of thin flat radio antenna film across a flat grey plain, the lines converging toward a low boxy central station on the horizon, faint starlight and the dense band of the Milky Way across the black sky, the rovers lit by their own small work lights, grey regolith with long tracks behind each rover, the upper left of the frame is dark sky with stars, 24mm lens, realistic NASA mission photograph --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, flags, watermark, Earth, astronauts, domes, sci-fi city, lens flare`
(The film: "On the far side of the Moon, shielded from Earth's radio noise, a telescope is set to listen." From the far side the Earth is never visible.)

---

### Concept 7 · The unfinished bridge (the gap) **(top pick)**

| | |
|---|---|
| **Idea** | At dawn, two enormous half-arches of steel reach toward each other across a gorge and don't yet meet: a glowing gap of gold sky between their tips. |
| **Why it earns the click honestly** | It pictures the film's own thesis (Part One, L33): "two crossovers, about twelve years apart ... This film lives in the gap between them, when we can design far more than we can build." It promises an idea, not a spectacle, and the film delivers exactly that idea. It is a metaphor, not a shot from the film: the type makes the link. |
| **Focal point and scale** | The gap of bright sky between the arch tips, at x 52 to 60%, y 24 to 34% (just right of centre so the type has the left). The two half-arches are big dark diagonals from the cliffs at the frame edges. Tiny ironworkers in orange on the left tip for scale. |
| **Light and colour** | The sun just below the horizon behind the gap: the gap is the brightest point; steel and cliffs in cool blue shadow (machine, the work not yet done), warm gold light in the gap and on the workers (human, the dawn). Mist on the river. |
| **Type space** | Sky above the left half-arch, x 6 to 44%, y 8 to 36%. If the left arch rises too high, the type sits on the cool cliff face at y 40 to 62% instead. |
| **At 168 px** | Two dark shapes almost touching with a bright point between them: one of the strongest silhouettes an image can have, and unlike anything in the AI-video feed. |
| **Risks** | Midjourney loves finished bridges and will close the gap (use `--no connected arch, finished bridge` and Thinking mode; up to four grids). Cable stays must be straight lines. The bridge isn't in the film, so the type must name the gap. Could read as an engineering video without the type. |

**Reality brief**
1. Big steel or concrete arches are built by cantilevering two half-arches out from each side of a gorge, each held back by straight temporary stay cables running to tall towers on the rims, until the two tips close at the crown (the Hoover Dam bypass bridge, USA, 2009 to 2010; the Chenab bridge, India, 2021).
2. A cable crane (a "high line") spans the gorge above to lower each new segment; segments are lifted only over the open gorge, never over workers.
3. Ironworkers at the tips wear hard hats, hi-vis and full fall-arrest harnesses tied off to the steel; nobody stands under a suspended segment.

**Prompt**
`documentary photograph at dawn of a giant steel arch bridge under construction across a deep rocky gorge, a symmetrical view from low in the gorge looking up and along it, two massive unfinished half-arches of steel box girders rise from the cliffs at the left and right edges of the frame and reach toward each other high above the river but do not meet, a clear gap of glowing gold sky between their two tips just right of the centre of the frame, each half-arch held back by straight temporary stay cables running to tall steel towers on the cliff tops, one thin cable crane line spanning the gorge above, the sun just below the horizon behind the gap so the sky there glows warm gold while the cliffs and the steel are in cool blue shadow, three tiny ironworkers in orange hi-vis and safety harnesses on the tip of the left half-arch for scale, thin mist on the river far below, the sky above the left half-arch is calm and open, 24mm lens, natural colour, heavy civil engineering photograph like the construction of the Hoover Dam bypass bridge --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, signage, watermark, finished bridge, connected arch, road deck across the gap, cars, sun disc, lens flare, people under loads`

- "do not meet" stays in the prompt as a positive layout description ("a clear gap ... between their two tips"); the `--no` list carries the negative.
- Thinking mode on: it has to hold a symmetrical layout, a gap in a set place, stays, towers and small figures at once.

**Variation prompt (side view, a concrete viaduct)**
`documentary photograph at dawn, a side view of a tall concrete viaduct under construction across a wide misty valley, two balanced cantilevers growing toward each other from two tall concrete piers, each cantilever ending in a steel form traveller, the two cantilever tips reaching across the centre of the frame and almost meeting, a narrow bright gap of warm gold sunrise sky between them just right of centre, the piers and decks in cool blue shadow, a tower crane beside each pier with nothing hanging from its hook, a few tiny workers in orange hi-vis on each deck behind safety rails, thin mist in the valley below, the sky above the left cantilever is calm and open, 50mm lens, natural colour, realistic heavy civil engineering photograph --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, signage, watermark, finished bridge, connected deck, cars, sun disc, lens flare, suspended loads`

---

### Concept 8 · Orbital dawn (the line of sunrise)

| | |
|---|---|
| **Idea** | Seen from orbit, the first light of sunrise breaks along Earth's edge while the cities below are still lit for the night. |
| **Why it earns the click honestly** | The title's "dawn", literally, in the film's Look A (stark orbit; the film uses real Earth-from-space footage, as at 31:40). Calm and true. |
| **Focal point and scale** | The sunrise point on the limb at x 68%, y 60%; the limb arcs across the lower third. |
| **Light and colour** | The razor-thin atmosphere band: red, orange, gold, white, blue, then black. Warm city lights below (human). |
| **Type space** | Black space top-left, x 6 to 46%, y 10 to 50%. |
| **At 168 px** | A bright arc and a bright point on black: clear, but it is the most common space thumbnail there is. |
| **Risks** | Generic; dissolves into the dark theme above the limb; says nothing about superintelligence without the type. A real NASA photo would be better than a generation (real-first rule), which makes Midjourney unnecessary here. |

**Reality brief**
1. From the space station (about 400 km up) a sunrise happens about every 90 minutes; the atmosphere is a thin, sharply layered band along the limb.
2. The sun is a hard white point; the night side shows warm sodium and white LED city lights and dark cloud tops catching the first light.
3. Camera exposures for the limb show no stars. NASA's astronaut photography archive (public domain) has thousands of these.

**Prompt**
`realistic astronaut photograph from a space station at the moment of orbital sunrise, the curved edge of the Earth across the lower third of the frame, the atmosphere a razor-thin band of layered colour along the limb, deep red and orange at the bottom, then gold, white and a thin bright blue fading to black, the sun a small hard white point just breaking the limb right of centre with a short soft glow, the night side of the Earth below still dark with warm orange and white city lights along a coastline, dark cloud tops near the limb catching the first light, black space above with no stars, the upper left two thirds of the frame is empty black space, 24mm lens, natural colour --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, watermark, stars, moon, planets, lens flare streaks, spacecraft, window frame`

**Variation prompt (with the station's robot arm in silhouette)**
`realistic astronaut photograph from a space station at orbital sunrise, the long jointed robotic arm of the station in dark silhouette crossing the right side of the frame from the bottom edge, its elbow and wrist sharp against the thin glowing band of the atmosphere, the curved edge of the Earth across the lower third, the band layered red, orange, gold, white and thin blue fading to black, the sun a small hard white point just breaking the limb right of centre, the night side below dark with scattered city lights, black space with no stars, the upper left of the frame is empty black space, 24mm lens, natural colour --ar 16:9 --style raw --s 75 --chaos 15 --no text, letters, logos, flags, watermark, stars, moon, lens flare streaks, astronauts, window frame`

---

## 6. Ranking, the top 4, and the type

### 6.1 Ranking

Scores are my judgement, 1 to 5. "168 px" is how it reads in the sidebar; "Own" is how much it belongs to this film rather than any AI or space video; "Honest" is how exactly the film delivers what it shows; "Risk" is how likely Midjourney is to get it right (5 = easy).

| Rank | Concept | 168 px | Own | Honest | Emotion | Risk | Total | Note |
|---|---|---|---|---|---|---|---|---|
| 1 | 7 The unfinished bridge | 5 | 5 | 4 | 4 | 3 | 21 | The film's thesis in one silhouette; nothing like it in the AI feed |
| 2 | 1 Still in the air | 5 | 5 | 5 | 3 | 5 | 23* | The film's own coin; easy plate. *Crypto read is the unknown the test must answer |
| 3 | 5 Robots build a telescope | 4 | 3 | 5 | 4 | 3 | 19 | Wonder and robots without cliché; gold reads tiny |
| 4 | 2 The people we love | 3 | 4 | 5 | 5 | 3 | 20 | The only human-led concept; tests "faces versus objects" with no face shown |
| 5 | 6 Building on the Moon | 3 | 2 | 4 | 4 | 3 | 16 | Strong but generic |
| 6 | 4 A star in a ring | 3 | 2 | 3 | 3 | 2 | 13 | Rare colour, but overweights fusion |
| 7 | 3 The data centre at dawn | 2 | 2 | 5 | 2 | 4 | 15 | Honest but cold; weak focal point |
| 8 | 8 Orbital dawn | 4 | 1 | 4 | 3 | 5 | 17 | Use a real NASA photo if ever chosen; generic |

The bridge ranks above the coin despite a lower total because "Own" and the hook count most for a new channel: the earlier viewer review said the real hook is the gap between the crossovers, and no other image says "gap" so directly. The coin is the safer, easier image and may well win the test.

### 6.2 Top 4 for the simulated audience test

| Test slot | Concept | Suggested type (2 to 4 words) | Pairs with a title that says... |
|---|---|---|---|
| A | 7 The unfinished bridge | THE 12-YEAR **GAP** | the coin flip or the best case (the image adds the gap) |
| B | 1 Still in the air | IF IT **LANDS WELL** | the two crossovers or the next fifteen years (the image adds the coin) |
| C | 5 Robots build a telescope | **THE BEST** CASE | the coin flip (the image adds the wonder) |
| D | 2 The people we love | THE NEXT **15 YEARS** | superintelligence, or the coin flip |

(Bold = the one word set in human gold.) Alternatives to try: "2027-2040" (a fact about the film's scope, never a prediction of an event), "THE BEST CASE" on any concept, "WHAT WE COULD BUILD" on 5 or 6.

**How I'd run the simulated test**
- Mock feeds at 168 x 94 (sidebar) and about 360 x 202 (phone home feed), each on dark (#0F0F0F) and light (#FFFFFF), with the duration badge "43:34" drawn on, among 10 to 12 real-looking thumbnails of recent AI and science videos.
- Each simulated viewer sees one title and thumbnail pair: (a) would you click, (b) what do you expect this video to show (an honesty check: the answer should match the film), (c) after 2 seconds, what was the picture (a legibility check).
- Score each pair by click intent times expectation match, so clickbait-like pairs can't win. Watch especially whether B is read as crypto.
- Then the real test: YouTube Test & Compare takes up to three thumbnails and judges by watch-time share, which rewards honest pairs; run the top three from the simulation.

### 6.3 Typography direction for the code-added text

| Property | Direction | Why |
|---|---|---|
| Typeface | **Archivo** (the film's narrator face, `F_NARRATOR`, variable width 62 to 125) | The thumbnail promises the film's look; it is outside the "AI default" type cluster (Inter, Space Grotesk, Plex Mono) flagged in docs/font_options_20261212.md. |
| Width and weight | Width 112 to 125 (expanded), weight 800 to 900 | Wide heavy letters keep their counters open at 11 px cap height; condensed faces clog at 168 px. |
| Case, spacing | All caps, tracking +2%, leading 0.92 | Caps give a flat, even top line that reads as one block at small size. |
| Size | Cap height 12 to 14% of frame height: 90 to 100 px caps on 1280 x 720 (about 125 to 140 px font size), 270 to 300 px caps on 3840 x 2160 | About 11 to 13 px caps at 168 px wide, the legibility floor. |
| Length | 2 to 4 words, at most 2 lines, at most about 14 characters per line | Research consensus (2 to 5 words); the badge and the left zone limit the width. |
| Colour | Paper #F2F2EE for the line; one meaning word in human gold #E8A64A (a machine word would take machine cool #3FA7C9) | The film's colour rule carried into the type; one accent word guides the eye without shouting. No red, no yellow-on-black "YouTube" palette. |
| Placement | Left zone only: x 6 to 46%, y 10 to 62%, ranged left, top-aligned with the strongest horizontal in the plate (horizon, arch, limb) | Clear of the badge (bottom-right), the hover icons (top-right) and the progress bar (bottom). |
| Legibility aid | A soft local scrim (a radial darkening of 20 to 35% behind the words, feathered over at least 40% of the type width), or a calm area chosen in the prompt; at most a very soft shadow (blur about 8% of cap height, 30% opacity) | Outlines, strokes, glows and boxes read as cheap and AI-made; the poster way is to place type where the image is already calm. |
| No secondary line | No small subtitle, no mono "SIMULATION" tag on the thumbnail | Anything under about 8% of frame height is invisible at 168 px; the title carries the rest. |
| Checks | Squint test at 168 px on dark and light; check that no letter falls on the gold gap or the coin; check that the gold word is still distinct from the white in greyscale | Colour-only contrast fails for colour-blind viewers and in greyscale previews. |

---

## 7. Before Geoff runs Midjourney

1. Pick up to four concepts (I suggest the top 4 above). Turn on Thinking mode for 2, 5 and 7 (and 6 if chosen); personalization off.
2. For each: one grid with the prompt as written; then drop `--chaos` and "vary (subtle)" the best image twice. Up to four grids for the bridge, which is the hardest.
3. Check each pick at full size: no text anywhere, no hands in view, cables and stays straight, one sun and one shadow direction, the type zone calm, the bottom-right corner unimportant, and for the plates (1 and 2) no coin, moon or sun disc in the sky.
4. Upscale the pick with the 4K upscaler and send it to me. I crop to 16:9, grade and grain it to the film, composite the Blender coin (1 and 2), set the type, and make the 168 px dark and light mockups for the test.

---

## 8. Sources

YouTube and thumbnail practice
- YouTube Help, Thumbnail and title tips: https://support.google.com/youtube/answer/12340300
- YouTube Help, Add custom thumbnails: https://support.google.com/youtube/answer/72431
- YouTube Help, Test and compare thumbnails: https://support.google.com/youtube/answer/13861714
- YouTube Help, A/B test titles and thumbnails: https://support.google.com/youtube/answer/16391400
- YouTube blog, Thumbnails: your video's billboard: https://blog.youtube/news-and-events/thumbnails-your-videos-billboard-on/
- Search Engine Journal, title A/B testing rolls out globally: https://www.searchenginejournal.com/youtube-title-a-b-testing-rolls-out-globally-to-creators
- Search Engine Journal, Do faces help YouTube thumbnails (1of10 data): https://www.searchenginejournal.com/do-faces-help-youtube-thumbnails-heres-what-the-data-says/563944/
- vidIQ Research, YouTube thumbnail study (July 2026): https://vidiq.com/research/youtube-thumbnail-study/
- vidIQ, Thumbnail design tips 2026: https://vidiq.com/blog/post/youtube-thumbnail-tips/
- vidIQ, Types of YouTube thumbnails: https://vidiq.com/blog/post/types-youtube-thumbnails/
- CollabPals, thumbnail tests: https://www.collabpals.com/research/youtube-thumbnail-tests
- OverseerOS, thumbnail text versus title study: https://www.overseeros.com/blog/youtube-thumbnail-text-vs-title-study
- Lowerstreet, thumbnail text length: https://lowerstreet.co/blog/podcast-youtube-thumbnail
- Toptal, thumbnail guide: https://www.toptal.com/creator/post/thumbnail-for-youtube-guide
- Metricool, 10 ways to enhance thumbnails: https://metricool.com/10-ways-to-enhance-your-youtube-thumbnails/
- Thematic, thumbnail secrets (duration overlay): https://hellothematic.com/?p=272980
- Thumbnail safe zone guide: https://youtube-thumbnail-preview-tool.pages.dev/youtube-thumbnail-safe-zone-guide.html
- Wild and Free Tools, safe zone guide: https://wildandfreetools.com/blog/youtube-thumbnail-safe-zone-guide/
- The Tech Outlook, 4K thumbnails up to 50 MB: https://www.thetechoutlook.com/news/apps/youtube-creators-can-now-upload-4k-thumbnails-up-to-50mb
- 9to5Google, YouTube dark theme #0F0F0F: https://9to5google.com/2022/10/26/new-dark-youtube-gallery/
- Netflix, The power of a picture: https://about.netflix.com/en/news/the-power-of-a-picture
- alici.ai, Veritasium thumbnail formulas: https://alici.ai/blog/youtube-thumbnail-formulas-get-clicks-veritasium
- Descript, proven thumbnail designs: https://descript.com/blog/article/7-proven-thumbnail-designs-for-higher-clickthrough-rates

Posters and AI imagery
- Better Images of AI guide (Dihal and Duarte, 2023): https://blog.betterimagesofai.org/wp-content/uploads/2023/02/Better-Images-of-AI-Guide-Feb-23.pdf
- Adobe, minimalist movie posters: https://www.adobe.com/express/learn/blog/20-minimalist-movie-poster-examples
- Creative Bloq, The Digger poster: https://www.creativebloq.com/design/poster-design/the-digger-poster-design-strikes-graphic-design-gold
- Creative Bloq, Alien: Romulus poster: https://www.creativebloq.com/news/alien-romulus-film-poster
- Space.com, modern sci-fi posters: https://www.space.com/entertainment/space-movies-shows/modern-sci-fi-movie-posters-usually-suck-but-supergirl-shows-that-it-doesnt-have-to-be-that-way
- Repo: docs/research_ai_visual_tells.md (tells 12 to 15)

Midjourney V9
- WaveSpeedAI, Midjourney V9 what's new: https://wavespeed.ai/blog/ai-news/midjourney-v9-whats-new-and-api/
- MindStudio, Midjourney V9 release: https://www.mindstudio.ai/blog/midjourney-v9-release
- MindStudio, best results in Midjourney V8: https://www.mindstudio.ai/blog/how-to-get-best-results-midjourney-v8
- AI Bacon, V9 goes default (9 Dec): https://aibacon.net/posts/midjourney-v9-default-live-preview-thinking-mode-4k-upscaler-dec-9.html
- MLQ, Midjourney moves users to V9: https://mlq.ai/news/midjourney-moves-users-to-v9-with-a-thinking-mode-and-4k-upscaler/
- Pasquale Pillitteri, V9 launch: https://pasqualepillitteri.it/en/news/42722/midjourney-v9-thinking-mode-4k-upscaler-live-preview
- freakyjolly, V9 guide: https://freakyjolly.com/midjourney-v9-guide/
- Midjourney, parameter list (official; check for V9 updates): https://docs.midjourney.com/docs/parameter-list

Reality briefs
- TechCrunch, CFS installs first SPARC magnet (Jan 2026): https://techcrunch.com/2026/01/06/commonwealth-fusion-systems-installs-reactor-magnet-lands-deal-with-nvidia
- American Nuclear Society, From SPARC to ARC (Feb 2026): https://www.ans.org/news/2026-02-27/article-7708/from-sparc-to-arc-cfs-prepares-for-a-firstofakind-fusion-plant/
- The rest (Webb's segments, Canadarm2, the Hoover Dam bypass and Chenab arch construction, lunar south-pole lighting, tokamak camera imagery, orbital sunrise) are standard public facts; for reference photos use the NASA Image and Video Library, NASA's astronaut photography archive, and Wikimedia Commons ("Mike O'Callaghan-Pat Tillman Memorial Bridge construction", "Chenab Bridge", "MAST tokamak").
