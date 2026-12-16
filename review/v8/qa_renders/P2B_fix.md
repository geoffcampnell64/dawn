# P2B_v13 QA visual triage (no code changes; no re-render yet)
Method: shot windows computed from motion/src/p2b/shots.tsx (esbuild-evaluated SHOTS + cue()), per-frame diff and phase-correlation series (320x180) on every flag, single frames at <=640 px on F14/F21 and the Delay freezes. Dropout and level_jump flags ignored (narration-only audio). Verdict (a) = intended, (b) = real problem. 10 visual flags: 9 (a), 1 (b) (F21).

| flag | t (s) | shot | verdict | cause (file:line) |
|---|---|---|---|---|
| F04 | 34.04 | P2-023c Delay | a | cover -> p.20 glide, smooth ramp (shift -2.9 .. -21.4 .. -0.4 px/frame @320 over 34.0-35.1), no snap; Dec26.tsx:95 cam keys onP20-0.1 -> onP20+0.45 (easeInOut) |
| F05 | 35.17-36.38 | Delay | a | read hold on p.20 after the glide settles and the "delay this training run" stroke is done; d=0.00 until the next stroke starts at 36.38 (= c.least-0.2, Dec26.tsx:87), calendar fill at 36.48 |
| F06 | 37.96-40.29 | Delay | a | read hold: the "weeks"/"tighten" strokes (38.1-38.9, Dec26.tsx:88-90) are thin (d 0.01-0.02, under the freeze threshold), then a true hold to 40.0 until row 2 opens (c.also-0.1, Dec26.tsx:43). Narration is on "tighten security. It also began..." |
| F07, F08 | 40.75, 41.29 | Delay | a | camera glide p.20 -> p.21 (toP21 = c.also+0.75, 0.6 s, Dec26.tsx:41,95): symmetric bell 0 .. -40.9 .. -0.5 px/frame @320 (peak ~245 px/frame full size, fast but smooth). "local median 0.0" = the preceding hold. Optional softening: toP21 + 0.6 -> toP21 + 0.9 at Dec26.tsx:95 |
| F10 | 61.33-63.71 | P2-024 Pact intro | a | false positive: six blank loose sheets drift on sin(t*0.4) (Pact.tsx:79-81, <=0.7 px/frame); phase shift 0.0, d 0.09-0.58 in a 3-frame sub-pixel pattern, no duplicate frames; gather starts 62.6 |
| F11 | 66.42 | Pact intro | a | designed: the cover opens like a book on "international" (rotateY -180*open, Pact.tsx:68 and 108); d rises 3.4 -> 10.5 smoothly; the phase-corr shift (-108 px) is noise from the 3D flip (r ~0) |
| F14 | 127.46-127.58 | P2-030b Proof | a | not a missing asset: the shot opens on an empty black ground (Proof.tsx:21 return, background #000). Box fade starts at cLab-0.5 (Proof.tsx:20, 127.62) and the caption fades in over 0.3 s from AT (Proof.tsx:55), so the first 4 frames (0.15 s) are pure black. It is the narration pause before "A lab" (cue 128.12). Prior shot (Testing) ends on a full panel at 127.40, so it reads as a 0.15 s dip. Optional: start the box at `a(cLab - 0.9, 0.6)` (Proof.tsx:20) |
| F15 | 145.71-146.92 | P2-030d METR | a | false positive: d 0.10-0.17 constant, the +-4 px/6 s camera drift (Dec26.tsx:127) under a finished p.21 highlight (second stroke ends 145.81); read hold while the narrator says "comparable to that which an employee" |
| F21 | 239.08-243.75 | P2-041 Dividend | b | not a missing asset; no black plate or absent clip (Dividend.tsx has no media). The shot is an all-code build and its first 4.55 s are empty: fund box appears on cue "dividend" (243.63, Dividend.tsx:37), levies/chart later, and the only thing drawn from frame 0 is the citizen grid at alpha 0.4 in EMB.dim (Dividend.tsx:61-63, luma 0.1). Narration L59 starts at 239.83: "The package that holds up best on a fast timeline starts with a national AI" plays over ~3.8 s of black. No title or label anywhere in the file (header comment line 5 promises "Proposal, illustrative" but nothing renders it; Head is imported at line 8 and unused) |

## Proposed fix for F21 (only (b))
File motion/src/p2b/Dividend.tsx:
1. Line 91-92, directly after `{canvas}` add the title and the promised label:
   `<Head t="The package that holds up best" sub="Proposal, illustrative" o={a(AT + 0.6, 0.6)} />`
   (x 110, y 64 like every P2B chart title; `a` is defined at line 89, `Head` already imported at line 8).
2. Line 37, start the fund outline 1.2 s earlier, on "national": `const fundOn = smooth(u01(t, c.fund - 0.8, c.fund + 0.5))` (cue 242.83 vs 243.63), so the build begins as the narrator says "starts with a national AI dividend fund" and the black ends about 3.7 s in, not 4.5 s. The payment/levy cues (c.pays, c.comp, c.use) stay on their words, so nothing else moves.
Re-render: P2-041 only (span 239.08-263.45, frames 5738-6323 of P2B); nothing else in P2B needs it.

## Notes
- Cuts/shots checked against P2B_qa.json cuts: every flag sits inside a single shot (shot starts from shots.tsx: Delay 32.06, Pact intro 60.96, Proof 127.47, METR 142.91, Dividend 239.08).
- Footage shots (Footage.tsx: WhiteHouse, Commerce, Plant, Pentagon, Weights, Whistle, Dna, Water, Launch, Trail, Juneau, Pumpjack, Work, Coin) raised no visual flags.
