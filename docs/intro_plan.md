# Intro render plan: P1-001 to P1-020 (Wells to the Part One card, about 3:10)

Decisions from the interview (9 Dec):
- **Scope:** through the title.
- **Coin:** a hero asset built properly in Blender. It has its own track and doesn't block the intro.
- **Typeface:** compare first.
- **Work montage:** video clips.
- **Paper beats:** METR, twice.
- **Cubes:** build the Powers-of-Ten field now.
- **A2b:** decided chart by chart (§2), and Geoff approved the mixed charts: human work in ember, machine work in the minds' inks.
- **Music:** direction approved (§4); generate it with ElevenLabs. Effects plan: docs/sound_plan.md.

## 1. Shot map
Times are from the v05 edit. Cost is new paid spend only.

| Shot | Words | Route | Status | Cost |
|---|---|---|---|---|
| P1-001 | (Wells card) | code: Earth limb + Inter Tight | **done** v02 | 0 |
| P1-001a | (burst, 3 s) | montage of 18 circles cut from finished shots | build **last** | 0 |
| P1-002 | Within about two years | code: night Earth | **done** v02 | 0 |
| P1-003 | thinking work | gen still + HappyWan + finish | **done** v02; add the network on the screens (code) | 0 |
| P1-003a | physical work as well | same pipeline: worker + robot, same load, quay below, same light | to do | $0.155 |
| P1-004, P1-004a | coin flip / goes well | coin flips through the whole sentence, no pause | **placeholder** (old coin) until the Blender coin lands | 0 |
| P1-005 ×5 | In an ordinary week… go to work | 5 shots × 3 s: crane cab, nurse, combine, office, kitchen; stills from I-series crops + HappyWan | to do | $0.78 |
| P1-005a | six in ten adults… forty hours | chart (week arithmetic) | exists as a kit frame; animate | 0 |
| P1-006 | eight trillion hours | person moment, about 5 s: worker at the hull (I11 ref); still + HappyWan | to do | $0.155 |
| P1-007–009 | each trillion a cube… thinking vs physical | **Powers-of-Ten field** (three.js, real imagery, 8 tiles, 2 thinking + 6 physical, 1800/1900 history) | to do (biggest code job) | 0 |
| P1-009a | fields and factories, kitchens and care homes | 2 quick shots reusing montage plates (combine, kitchen) or new care-home still | to do | $0–0.16 |
| P1-010-paper | METR… | paper beat: METR paper + logo, figure lifts off | to do | 0 |
| P1-010, P1-011 | doubles every 3.5 months | METR chart | **done** v01 (font per §3) | 0 |
| P1-012-paper | When METR assessed Anthropic | paper beat | to do | 0 |
| P1-012 | twice as fast | chart, **A2b** | style approved; build | 0 |
| P1-013 | a quarter of its research | chart, **A2b + ember** (§2) | build | 0 |
| P1-014 | data centres full of chips | NASA server-hall photo, layered 2.5D | done v01; redo layered | about $0.02 |
| P1-015 | forty times a person's working week | chart, **ember → A2b** (§2) | rebuild | 0 |
| P1-015a | hire as many copies… | deep network pull-out | **done** v01 | 0 |
| P1-016 | Each generation improves the next | network generations (minds) | to do | 0 |
| P1-017 | a feedback loop… singularity | ring of streams accelerating (minds) | to do | 0 |
| P1-018 | held back by the physical world | data campus + cooling tower at dusk; still from refs + layered 2.5D | to do | about $0.05 |
| P1-019 | The Dawn of the Superintelligence Era | **keep the previous title (v03): Archivo over the real NASA limb plate** (Geoff's pick), add 2.5D motion + the title hit | refine | 0 |
| P1-020 | Part One. The Two Crossovers. | Part card, limb at the bottom edge | rebuild | 0 |

**Paid total for the intro:** about $1.35 (8 HappyWan clips and their stills, plus 2 layered plates). The running total stays well under $20.

## 2. A2b or ember, chart by chart
I'd extend the house rule rather than break it. Human work stays **ember** (warm, the surface we've used). Machine work takes the **minds inks (A2b)**, the same colours as the network shots, so a chart's look tells you whose work it is.

| Chart | Case | Style |
|---|---|---|
| P1-005a working week | It's about people: 3.5 billion workers. | **ember** |
| P1-010/011 METR | An outside measurement of AI, the evidence. It reads best in the film's evidence look, and the paper beat introduces it. The inks start when the story goes *inside* the labs. | **ember** |
| P1-012 twice as fast | Inside the lab, models building models. | **A2b** |
| P1-013 research share | The one chart about both: human-led research as ember dots, the AI-led quarter in inks, growing from the left. The split you see is the point of the line. | **ember + A2b** |
| P1-015 forty weeks | One person's week (one ember square) becomes forty weeks of machine work (forty ink clusters). The same handover, shown in colour. | **ember → A2b** |
| P1-016/017 | Abstract network shots, the minds family. | **A2b inks** |

## 3. Typeface (decided)
Archivo stays for titles, cards and chart labels (Geoff preferred it to Inter Tight, and the previous title most). Inter Tight is used only for the Wells quote card. IBM Plex Mono stays for numbers.

## 4. Music direction (proposal)
Sparse and patient, built from one theme that grows across the film. A quiet rising piano figure (the "dawn" motif) sits over a low drone. The music leaves space for the voice, and it goes to silence on purpose.

| Cue | Picture | Music |
|---|---|---|
| M1 | Wells over the limb (0–7 s) | a low sustained drone, almost felt rather than heard; a single high piano note as the line holds |
| M2 | burst (7–10 s) | 18 short percussive hits, tight to the cuts (designed in code from the cue sheet, or one generated hit pattern) |
| M3 | L1, the cold open (10–31 s) | a soft pulse under the voice, about 70 BPM; it thins to near-silence on "coin flip" so the line lands |
| M4 | L3–L13 (31 s–2:58) | a slow-building bed: piano and low strings, the motif half-stated, density rising with the feedback loop (L13) |
| M5 | title (2:58–3:05) | the motif stated fully once, swelling, then a hard cut to silence on the last word of the title |
| M6 | Part card | a single sustained tone |

The touchstones are Jóhann Jóhannsson (*Arrival*), Max Richter and Ólafur Arnalds: restrained, human and warm, not "tech".

**Needed:** music generation is **not** in the ElevenLabs connector we have, which is speech-only. Add the full one in Settings → Connectors → Add custom connector, at `https://api.elevenlabs.io/v1/mcp`. Then I generate **one 30 s test of M4** first and check the cost before generating the rest.

## 5. The coin (separate track, hero asset; Blender 5.3.1 on Geoff's PC)
- **Pipeline (agreed):** each face is designed as an image (Seedream 5.5 edit, Geoff's photos as references, monumental Soviet-era bas-relief, no text). Then a relief map per face (Hi3D image-to-relief), then the Blender build. Faces v2 (current): `assets/coin/face_heads_v2.png` (the sphere radiates rays: the atom of superintelligence, a gift from the gods) and `face_tails_v2.png` (a pile of skulls, after Geoff's photo).
- **No text on the coin.**
- **Never the same shot twice.** The coin model is one asset, but each appearance gets its own camera and moment: macro on the milled edge, top-down spin, low angle against the sun, the orb catching light, silhouette edge-on, the skull face in raking light, reflection, out-of-focus foreground… A repeat is allowed only when it's deliberate and non-obvious (for example the end of Part One echoing the opening at a new angle). The full list of coin shots goes in the shot guide before rendering.
- I write a Blender Python script that builds it from your exact coin photos: relief from the photos, a milled edge, a beaded rim, brushed steel, a polished sphere of light on the heads side.
- I also set up a turntable light rig and a flip animation.
- You run the script on your PC and render a short test. We iterate on stills first.
- Source photos (Geoff's, with permission) are already in the repo: `refs/coin/hand_orb_stock_ref.webp` (heads) and `refs/coin/skull_crowd_coin_ref.webp` (tails). The v03 three.js coin with depth-guessed relief was rejected, so the Blender build models the relief properly rather than guessing it from depth.

## Build order
1. Typeface comparison (stills).
2. P1-003a, and the network on P1-003's screens.
3. The work montage stills: 5 stills first for your OK, then 5 clips.
4. P1-006.
5. The field (P1-007–009).
6. Paper beats.
7. A2b charts (P1-012/013/015).
8. P1-016/017.
9. P1-018.
10. Title and Part card.
11. Burst.
12. Intro preview render.

The coin and music run in parallel once you've added the connector and the photos.

## Render queue (9 Dec, evening)
| Status | Shots |
|---|---|
| **Done** | P1-001 Wells v02 · P1-002 night Earth v02 · P1-003 control room v02 (HappyWan) · P1-010/011 METR · P1-015a deep network |
| **In Blender on the PC** | P1-004 "the flick" + P1-004a "the hang" (`docs/blender_coin_shots_prompt.md`): test stills, then the full render |
| **Code here, free** | the network on P1-003's screens · P1-005a working week (ember) · P1-007–009 the field · paper beats before P1-010 and P1-012 · P1-012 (A2b), P1-013 and P1-015 (ember + inks) · P1-016/017 network generations and ring · P1-014 layered 2.5D · P1-019 title (v03, Archivo, + motion and the hit) · P1-020 Part card · P1-001a burst (last) |
| **Paid, about $1.25** | P1-003a quay ($0.155) · work montage ×5 ($0.78) · P1-006 hull ($0.155) · P1-018 data campus plate ($0.05) · P1-009a ($0–0.16) |
| **After picture lock** | effects per shot (ElevenLabs), music (needs the full ElevenLabs connector) |
| **Then** | edit v06 and the intro preview (P1-001 to P1-020) |

## The burst (P1-001a): 18 circles, 4 frames each, 3 s, small to large
Each circle is centred at the same size, so the cuts land like match cuts. It's a flash-forward to images from later in the film, ordered as a "powers of ten" build. Free sources first; generate only the gaps ($0.03 each).
| # | Circle | Source |
|---|---|---|
| 1 | an atom-like glowing sphere (the orb of the coin, macro) | the coin height and render |
| 2 | a living cell | NIH / Openverse (CC) |
| 3 | a petri dish | Openverse |
| 4 | an iris | Openverse |
| 5 | a silicon wafer | Openverse |
| 6 | a lens or a camera aperture | Openverse |
| 7 | the network sphere (minds) | our render |
| 8 | a turbine hub | Openverse |
| 9 | a reactor port / tokamak view | Openverse / generated |
| 10 | a solar furnace mirror field from above | Openverse / generated |
| 11 | a radio dish | NASA / Openverse |
| 12 | a centrifuge or roundabout from above | generated |
| 13 | the Moon | NASA |
| 14 | the Sun (SDO) | NASA |
| 15 | the DOG11 Earth card | our render |
| 16 | the night Earth | our render (P1-002) |
| 17 | **the coin: heads, straight on, the sphere catching light** (it plants the coin about 10 s before the flick; a different view from both coin shots) | the PC's check render |
| 18 | the Earth's limb at first light | our render (P1-001) → black |

## Revised opening (9 Dec, Geoff): quote, premise, burst, title, Part One card
| Time | Words | Picture |
|---|---|---|
| 0-5 s | (none) | Wells over the limb (shortened to 5 s) |
| 5-24 s | L1, the premise | night Earth, P1-003 control room, P1-003a palletising, P1-004 flick |
| 22.7-25.4 s | "This film is about the version that goes well" | P1-004a: heads turns to us on "goes well", the camera pushes into the sphere |
| 25.4-28.5 s | "…and what it would take to get there." | **the burst** grows out of the sphere: centred circles, slow then accelerating to 2 frames, sinking and growing, landing on the Earth as the limb |
| 28.5-32 s | L15 "The Dawn of the Superintelligence Era." (the original take) | **title, option B:** one continuous move in our Earth, the sun rises behind the limb, the title in Archivo (styled like v03) |
| 32-35 s | L17 "Part One. The Two Crossovers." | Part One card |
| 35 s on | L3 "In an ordinary week…" (L13 then flows straight into L19) | as planned |
No words change; only the order of recorded lines. The coin face leaves the burst (the burst now starts from the sphere and ends on the Earth).
