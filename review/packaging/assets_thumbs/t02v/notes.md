# t02 developed: the split coin, six options (15 Dec 2026)

Geoff's notes on t02 were: make the split keep the hand readable, try "Humanity's coin flip" as the text, and put two worlds under the coin (robots building robots on the good side, the nuke on the bad side). These six options are built only from assets we already have. The worlds are placeholders until the Midjourney plates come back (prompts at the end).

Files: `t02a.jpg` … `t02f.jpg` (1280×720), `sheet.jpg`, `phone_sheet.jpg` (each at 168 px on a dark #0f0f0f and a light #ffffff row, grey title bars, a blank block where the duration badge sits).

## What changed in the coin

- **The hand now stands upright.** There is a new still of the same coin model; only the camera and the coin's pose changed. The coin is turned 18° (a 3/4 view, so the milled edge shows) and spun about its own axis so the hand stands upright, holding the sphere at the top. The film's key light now rakes across it correctly. The old t02 cut the hand in half, so it read as a fist.
- **The split runs beside the hand, not through it.** The hand and sphere fill the middle half of the face, whatever the angle, so any split that keeps them whole leaves tails about 25 to 30% of the face. I put the line just right of the fingers, where a full upright skull and parts of two more show. That is enough to read as skulls at full size and as a dark band at 168 px.
- **Rejected:**
  - A curved crescent along the rim: its tips cut the fingers.
  - A true 60/40 split: it has to cut through the hand.
- **Tails** uses the same 3/4 view, with the skulls upright and tinted dark (the film's OddsStrip tail tint, darker). **Heads** uses the film's gold tint.
- **The seam** is a thin warm-white line with a soft glow, carried across the whole frame. Option f uses a plain dark cut instead, for comparison.

## The six options

| # | Split | Worlds | Text | Notes |
|---|---|---|---|---|
| **t02a** | Vertical seam beside the hand, coin centre-left | Humanoid arms assembling a robot motor (SECTION-C_v12 @30.5 s, graded warm) / Ivy Mike (the bomb in the Part Two A catastrophe burst, `p2a/burst/hbomb.jpg`, graded cold) | HUMANITY'S **COIN FLIP** in one line across the top | Most balanced: both worlds visible, and the title reads at 168 px. **My pick as the direction.** |
| t02b | Same | Same | HUMANITY'S over the good side, **COIN FLIP** over the bad side | The words sit on their own worlds, but "HUMANITY'S" is small (78 px) to fit its half. |
| t02c | Same, coin as large as the frame allows | Same | None (the title carries it) | The strongest coin. Use with a title that says "coin flip" or the odds. |
| t02d | Same, coin on the right | Worlds behind the coin only; calm dark panel on the left | HUMANITY'S / **COIN** / **FLIP** stacked left | The most legible text. The worlds are squeezed to a strip, and the skull side sits closest to the badge. |
| t02e | Diagonal seam parallel to the hand (coin as rendered, no spin) | Worlds split on the same diagonal | Stacked top left | Shows the diagonal idea. The bad side shrinks to a corner, so the nuke barely registers. Not recommended. |
| t02f | Vertical, clean dark cut instead of the glow | **Geoff's MJ V9 still `assets/mj_v9/solar_robots.png`** / Ivy Mike | Split, as in b | Tests the good-side asset. The MJ robot reads as "machine at dawn" better than the film frame does, but it builds a solar farm, not robots. Its "AUTONOMOUS ROBOT" sign falls behind the coin. |

## Phone test (168 px)

| Element | At 168 px |
|---|---|
| Gold coin, upright hand, sphere | Reads clearly in all six. The hero works. |
| Skull side | Reads as a dark band on the coin. The skulls themselves only show at larger sizes. This is acceptable: the dark half plus the blast says "the bad side". |
| Title "HUMANITY'S COIN FLIP" | Readable in a, d and e. In b and f "HUMANITY'S" is the weak word. |
| Good world (film frame of the humanoid's arms) | **Weak.** It becomes a warm, busy texture and nobody will see "robot" at 168 px. This is the main reason to make a Midjourney plate. |
| Bad world (Ivy Mike) | **Partly works.** The bright cloud and the orange fire band read as "blast", but the mushroom shape (the stem) is too small and falls near the coin, and the cloud is bright-on-dark like the coin. It is good enough for a test, not for the final. Prompt B1 or B2 below should replace it. |

**Recommendation:** go with **t02a**'s layout (coin centre-left, vertical glowing seam, title across the top). Use t02c as the no-text variant for a title that names the coin flip. Generate the two plates below and drop them into the same composition.

## Midjourney V9 prompts (two per side)

Both plates fill one side of a 16:9 frame. Generate each at **--ar 8:9** (a half-frame). We crop and place them in code, and the coin covers the inner edge (the side toward the centre). So each prompt asks for **one bold silhouette in the outer third** and a **calm, low-detail inner third**. Light comes from the outer edge: warm and low on the good side, cold or burnt on the bad side. The same rules as before apply:
- no Seedream; Geoff runs Midjourney himself;
- no faces, no logos or lettering, people small and seen from behind;
- real industry only;
- no "cinematic", "epic" or "volumetric";
- Midjourney never draws the coin.

**Good side** (plate on the LEFT; silhouette in the left third; calm right third):

G1, the robot factory as it really works (robots building robot arms):
```
documentary photograph inside a vast new robot factory at sunrise, in the left third one large white six-axis industrial robot arm inside a yellow mesh safety fence lowers the forearm of another half-built robot arm onto a steel assembly fixture, the white arm is a single bold diagonal shape against a bright back wall, behind it a straight line of identical fenced robot cells recedes toward tall windows, low golden sun comes in from the left through the windows and rims the white arm and the floor in warm gold, the right third of the frame is calm: smooth pale concrete floor in soft cool shade, out of focus, one engineer very small and seen from behind far down the aisle outside the fences, rich saturated natural colour, 35mm lens, deep focus --ar 8:9 --style raw --s 100 --no text, letters, words, numbers, logo, signage, watermark, faces, sparks, welding, light rays, fog, haze, coin, glowing lines, sci-fi
```

G2, humanoids at the open side of the line, as in today's pilot plants:
```
documentary photograph of a humanoid robot assembly line at sunrise, in the left third a white humanoid robot seen from behind stands at the open side of a slow assembly line and fits a joint actuator into the shoulder of another humanoid robot held upright in a steel assembly cradle, the two robot bodies make one bold pale silhouette against a darker wall, further along the line fenced industrial robot arms work in their cells, low warm sun from tall windows on the left rims both robots in gold, the right third of the frame is calm soft-focus grey floor and shadow, no people near the robots, one technician small and from behind at a distant workbench, rich saturated natural colour, 50mm lens --ar 8:9 --style raw --s 100 --no text, letters, words, logo, signage, watermark, faces, robot faces with eyes, sparks, light rays, fog, haze, coin, sci-fi, glowing
```

**Bad side** (plate on the RIGHT; silhouette in the right third; calm left third). Is the existing Ivy Mike still enough? **For a direction test, yes; for the final, no.** At 168 px it reads as a bright blast, but not unmistakably as a mushroom cloud: the stem is tiny, the cap is a round puff, and the bright-on-dark cloud competes with the gold coin. A plate with a tall, clean mushroom silhouette set in the outer third fixes both problems. (Midjourney may refuse or water down explicit nuclear prompts; both prompts describe a historical test photograph, with no city and no people.)

B1, cold (matches the film's cold bad side):
```
historical colour photograph of an atmospheric nuclear test seen from very far away across a flat open ocean at dusk, in the right third one tall mushroom cloud with a clear narrow stem and a broad flat cap, the whole cloud a single bold shape, lit from within at its base by dull orange fire and cold blue-white above, the sky a deep cold steel blue going to black at the top, the left third of the frame is calm: empty dark sky over a flat dark sea, no other clouds, large-format 1950s test documentation photograph, natural colour, 80mm lens --ar 8:9 --style raw --s 75 --no text, letters, numbers, logo, watermark, city, buildings, people, ships, aircraft, skulls, coin, lens flare, light rays
```

B2, burnt (the silhouette reverses: a dark cloud on a burning sky, which reads even better small and contrasts with the gold coin):
```
historical colour photograph of a nuclear mushroom cloud seen from far away across a flat desert plain at sunset, in the right third the tall stem and broad cap stand as one dark ash-brown silhouette against a burning orange and deep red sky, the ground below a flat dark line, the light from behind the cloud and low on the horizon, the left third of the frame is calm: smooth graded sky from dull red to near-black with no other clouds, large-format 1950s test documentation photograph, natural colour, grain, 80mm lens --ar 8:9 --style raw --s 75 --no text, letters, numbers, logo, watermark, city, buildings, people, vehicles, skulls, coin, lens flare, light rays
```

Pairing: G1 + B1 keeps the film's colour rule (warm good, cold bad). G1 + B2 gives the strongest contrast at 168 px (a bright silhouette on the left, a dark silhouette on the right), but both sides are then warm-toned.

## Sources and licences

- Coin: tools/coin/blender_coin.py, unchanged; the new pose and camera only.
- Good side (film frame): SECTION-C_v12 @30.5 s, a real humanoid footage frame already in the film.
- Good side (MJ): Geoff's own V9 still, assets/mj_v9/solar_robots.png.
- Bad side: Ivy Mike (1952), US government photo, public domain, already in the film (Part Two A burst; credited in docs/description_credits.md).
