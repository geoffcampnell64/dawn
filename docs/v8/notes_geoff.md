# Notes for v8 (Geoff, 15 Dec, during v7) - compile lists only, do not act yet

1. "We need a different clip for people share in what the machines produce. This current one feels way too much like staged stock footage. Can we do a survey through the whole video and find any clips that have an obvious stock footage feel, I'm aiming for much more of a documentary feel."
2. "The on screen image credits need to be way more subtle and in a bottom corner rather than a top corner. Also no grey background. We also need to remove as many of them as possible."
"Let's not fully act on this yet, just compile a list."
Standing rules: footage credits go in the description (docs/description_credits.md); NASA/agency credits may stay on screen; data/paper sources stay on screen. Nothing important below y about 880 of 1080 (the bottom corner credit is the exception Geoff asks for: keep it small and clear of the YouTube timestamp in the bottom right if possible, so bottom-left is likely best).

## Decisions (Geoff, 15 Dec)
- Replace stock-feel shots 1-5 if possible, with more documentary-feeling material: #1 P7 meal (L147 "share in what the machines produce"), #2 P3B women_s24 (L79), #3 P2B civic_care preschool (L59), #4 P3B women2_s24 (L79), #5 P5 care.mp4 (L109). "The remainder I'm happy with."
- On-screen credits: the audit's plan, option B: only picture credits go bottom-left (small, faint, no box); data and paper sources stay in place, lose the box, same faint type; 30 picture credits leave the screen for the description.

## More v8 notes (Geoff, 15 Dec, after v7)
- Cold open office clip (stock survey #6, open/office_f35_s24.mp4): "is there any way we could slow it down a little bit? It currently feels ... very, very fast ... a frantic pace compared to the other clips."
- "I would like highlighter on paper sounds synced to the movement of the highlight ... It should be 11 Labs generations though. Just use your generated encode timestamps essentially for timing."
- "The cube Foley work is weak." and: "I essentially want all Foley work done by Astra ... the 11 Labs style stuff can handle papers and stuff like that, but every graph, motion graphics or similar thing like the cubes shots, the robots shots, all of that needs to run through Astra ... a master prompt with all of the individual clips and full instructions ... think very hard about the shots, what we're trying to communicate ... the sound effects have to support the message, not distract ... simple Foley work for every single graph from Astra ... a master zip file ... find what the maximum upload limit is ... we might have to do it in multiple passes ... tell it that the maximum upload limit for Claude Code is 30 megabytes, so I need to send it the clips back in 30 megabyte things ... I'm on the first notch of the paid plan for Astra, so think hard about this [usage]."
- Paper movements: "Some of the paper movements that we have are too dramatic. We need to revert some of them. Anytime we have a clip raising off the page, that should only be in the case where it's really struggling to read otherwise. And if it does, we need to leave enough time to actually read that clip ... the actual important information that the viewer wants to see is the title, and they just want the date to be clear. So let's do a survey of all of those clips and make sure that they're readable. And I want you to give me the fixes prior to rendering out the full V8."
- Earlier note (Geoff, 15 Dec): "I don't want any more Astra generated clips unless absolutely necessary" is now superseded for motion graphics: Astra does all graph / motion-graphics Foley in v8.
- Section C, L31 "The joints alone make up roughly half of what a humanoid costs": "upgrade the shot we have of the humanoid robot and maybe have it very gently spin ... starts at like a left 3/4 shot and rotates to a right 3/4 shot." (Blender re-render of the Apollo with tracked joint positions; tools/blender/apollo_turn.py)
- Bottom-left credits may have "a little bit of a gray background ... I still want it to be subtle" (done: faint dark plate).

- Paper fixes 1-6 of docs/v8/paper_survey.md approved: "I'm also happy for you to fully act on the paper stuff." (Geoff, 15 Dec)
- AI Futures / AI 2027 chart (Section B): align it with the film's data using the closest honest framing, readable, relevant (Geoff, 15 Dec); proposal in docs/v8/ai2027_chart.md first.
- Payoff moments (Geoff, 15 Dec): every image burst gets the cold open's burst treatment, and the major payoff moments (catastrophe lands etc.) get a key musical moment that underscores without overshadowing; review everything and plan it for v8 (docs/v8/payoffs_plan.md).
- Medical slideshow v8b approved: "The new slideshow is great." (Geoff, 15 Dec)
- AI Futures chart: build it and show a rendered preview before it goes in (Geoff, 15 Dec).
- Astra send-off must include the v8-corrected graphics (AI Futures chart, Apollo cost-share shot, medical slideshow): PART 1 (unchanged shots, v7 picture) now, PART 2 (changed shots) from the v8 section renders.
- Odds graphic (Section C, L33-L35): add Daniel Kokotajlo and other high-estimate forecasters to show the gulf toward doom, more coins flipping, coins slightly more real (Geoff, 15 Dec).
- Astra: all superintelligence node-graph scenes share one sound identity that scales with the count on screen; never step on the singularity shot (Geoff, 15 Dec).
- I. J. Good card: the word SINGULARITY in big title type on "singularity" (Geoff, 15 Dec): done (sectionA/GoodCard.tsx).

## B-roll picks (Geoff, 15 Dec, from the v8 B-roll options page)
- Shot 1 (P7 L147): none of 1A–1C; needs better options (new search running).
- Shot 2 (P3B L79, first half): 2A and 2B (both: 2A then 2B).
- Shot 3 (P2B L59): 3B (trail crew photo, still or very slow push).
- Shot 4 (P3B L79, second half): 4B (crop or blur the Philips badge and Windows desktop).
- Shot 5 (P5 L109): 5B (neonatal nurse).
- Shot 6 (cold open L1): 6B (office staff at laptops, real time).

## Disk (Geoff, 15 Dec)
- Approved: delete renders/FILM/Dawn_master_20261215_1421.mp4 (v7 master, 2.5 GB) once the v8 section renders start. Keep the v7 720p (Astra PART 1 reels were cut from it).
- Shot 1 (P7 L147): 1bD (evening crowd toward the sun) then 1bE (Seoul night-market stall), cut on "share" (Geoff, 15 Dec).
- Shot 3 (P2B L59): first half the original preschool clip, cut on "because" to 3B trail crew for the second half (Geoff, 15 Dec).
- Shot 1: 1bD for the whole slot (Geoff, 15 Dec).
- Bursts (P2A catastrophe, P7 reversed close): voiced by Astra, modelled on the cold-open burst tick (Geoff, 15 Dec).
- Holds: none (my call, Geoff unsure what they were; they would shift timing after Astra). Apollo caption: "approximately" dropped (Geoff). Paper leftovers B03/B17: being fixed.
- Wet-bulb line (L125): no change; no cooling-centre shot (Geoff, 15 Dec). The heat map loses its flame motif, keeping the mood.
- Mix plan for the v8 assembly (16 Dec, from the Astra inventory): Astra graphics stem +3 dB, B-roll stem 0 dB (3 dB under the graphics; beds measured louder),
  music ducks only under the graphics stem (slow, shallow); light pass mutes every row Astra voices plus the 33 text-landing ticks; P7 placement uses
  review/v8/p7_vo_shift.json; the dawn close (P7 214-222.7) stays music-only; contrast_check before delivery.
- Catastrophe burst: 6 ticks, no tick on the cut-in (my call; matches the cold-open rule). Room tone under code-built scenes: yes (Geoff, 16 Dec).
- Anthropic "Evidence from scaling agents" (15 Dec 2026): Geoff approved on-screen changes 1-4 (43,000 agents bar on A13; L41 "over 10 workweeks to read"; A13 caption "restated by the Anthropic Institute"; checks on A12b and the staff numbers), fix the staff numbers, and add a paper shot of the report. L27 unchanged.
- Final mix level for the Astra B-roll stem: 0 dB (alone it passes the voice check with 0 FAIL; +3 dB gave 11). Recheck the full background at assembly; drop to -3 dB if needed.
- Final delivery (Geoff, 16 Dec): master only, no 720p/960; HEVC (x265 slower, CRF 20, 10-bit), AAC 256k.
