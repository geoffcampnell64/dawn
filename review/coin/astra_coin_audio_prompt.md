# Prompt for GPT-6.3 Astra: coin sound track (14 Dec 2026)

**Attach:** `COIN-END_1080p_widelit-quote_no-audio.mp4` (required).
**Optional:** `coin_ping_v1.mp3`, the film's existing coin strike, if you want the timbre to match the rest of the film. Delete the "Reference sound" paragraph if you don't send it.
**Run in:** Codex or a Work session with code execution, at high reasoning effort.

Copy everything between the lines.

---

You are a film sound designer and an audio programmer. Make the sound track for the attached clip.

**Goal**

Make the sound a real coin would make on this table: a heavy metal medal dropped spinning onto a solid tabletop, where it strikes, chatters, rolls and wobbles. It must be synced to the picture to within one frame (42 ms). This is the last shot of a documentary film, so it must sound like a real recording of a real object: no music, no "magic" sounds, no whooshes, no reverb wash.

**How to work**

You cannot output audio directly, so produce it by writing and running code (Python with numpy/scipy/soundfile, plus ffmpeg).

1. Watch the clip once, then the time windows named below.
2. Build the track.
3. Render it and mux it onto the clip.
4. Watch and listen to your own muxed result.
5. Fix what is off.

Do not stop to ask questions. Where something is unclear, pick the most physically realistic option and say what you assumed in your final report.

**What is on screen**

- The film plays this in slow motion, 24 fps, 1920 × 1080. The coin sits in the right third of the frame on a near-black, matte tabletop under a single low key light.
- Text (a quotation and its source) fades in on the left from about 5.4 s. It makes no sound.
- The picture hard-cuts to black at exactly **12.400 s** and stays black to the end of the file.

**Ground truth timeline (use this, do not re-detect)**

The coin's motion comes from a rigid-body physics simulation, so every contact time below is exact. Clip time is in seconds from the first frame. Brief, fast contacts are easy to miss in video, so trust these times over your own detection. Use the picture to confirm, and to judge weight and rhythm.

*The coin*
- A solid steel medal, 38 mm across and 3 mm thick, weight about 27 g.
- A plain rim and raised relief faces.

*The table*
- The table is solid hardwood with a dark matte finish. That is the assumption; the surface is not visible enough to tell.
- Friction coefficient 0.39.

*Speed*
- The picture is slowed: 0.25× real speed from 0.4 s to 2.8 s, then a smooth ramp up to about 0.59×, held from 4.8 s to 8.0 s. Then a smooth ramp down to 0.30× from 10.0 s to the end.

*Phases*

0.000–0.888 s: the coin hangs, then falls, spinning fast about its vertical axis. There is no contact, so this stretch is near silent.

**0.888 s:** first strike, rim on the table, impact speed 0.65 m/s. It is the loudest sound in the clip. Then two hops:
- **1.310 s** (0.30 m/s, about −8 dB relative to the first strike);
- **1.529 s** (0.24 m/s, about −14 dB).

1.5–4.0 s: the coin is spinning fast on its edge and bouncing. These are discrete rim ticks at these times (time: impact speed in m/s):

`1.575:0.02, 1.689:0.11, 1.837:0.12, 1.974:0.15, 2.099:0.16, 2.226:0.16, 2.401:0.13, 2.491:0.09, 2.577:0.10, 2.679:0.12, 2.814:0.11, 2.949:0.11, 3.073:0.16, 3.223:0.15, 3.361:0.15, 3.467:0.16, 3.533:0.12, 3.624:0.15, 3.711:0.16, 3.760:0.06, 3.808:0.10, 3.853:0.07, 3.894:0.08, 3.932:0.04, 3.984:0.13`

Scale each tick's loudness by its impact speed. Loudness grows roughly with the square of speed, so a 0.16 tick is about −12 dB under the first strike.

4.0–7.0 s: the bounces become a dense, light chatter. On screen that is about 100–130 micro-contacts per second, each very soft (0.03–0.05 m/s). The rim touches the table 25–55% of the time. This should read as a fine metallic buzz or rattle, not as separate clicks.

7.0–12.4 s: the coin is now rolling on its edge most of the time (60–95% contact), a continuous rolling hum with occasional light ticks (about 15–30 per second, fading). The spin keeps slowing, and the coin rocks side to side with a growing swing. The swing peaks are below (time: degrees from upright); the deepest swing is at 11.83 s.

`7.43:16, 7.81:18, 8.02:17, 8.26:21, 8.53:20, 8.86:26, 9.31:25, 9.98:35, 10.85:38, 11.83:50`

At each peak the contact point slides out to the rim, and the rolling hum swells and drops in pitch slightly. Between peaks it eases. The coin is passing back through upright when the picture cuts.

**12.400 s:** the picture cuts to black. All sound stops with it: a 5 ms fade to digital silence, no tail, no reverb. The film ends on that silence.

**Slow-motion rule (important)**

Do not pitch-shift or time-stretch the sound to match the slow motion. Every contact keeps the natural pitch, sharpness and ring of a real coin heard at real speed. Only the timing follows the picture: events land at the on-screen times above, and the rattle and hum follow the on-screen rhythm. This is how slow-motion shots are normally sound-designed.

**How it should sound (physics to build from)**

*Coin ring*
- A thick 38 mm × 3 mm steel disc rings high. Its first free-plate bending modes are near 10.5 kHz and 18 kHz, plus fainter inharmonic partials.
- Model each strike as a short contact-force pulse (about 0.2–1 ms; harder hits are shorter and brighter) driving a bank of damped modes.
- Use decay times of about 0.3–0.8 s for the strong strikes. The ring is partly damped while the rim stays in contact.
- Vary the mode amplitudes and the pulse shape a little on every hit, so no two ticks are identical.

*Table body*
- Each strike also excites the wood: a soft, low knock around 150–600 Hz with a short decay (30–80 ms).
- This is what gives the first strike its weight. It should be clear on the first strike and the two hops, and faint in the light ticks.

*Rolling hum*
- Make this from many tiny contacts plus rolling-contact friction noise: band-limited noise, roughly 1–6 kHz, shaped by the contact fraction.
- Add a soft low "whirr" from the table, amplitude-modulated by the wobble rate.
- As the spin slows the texture gets slower and grainier, never a clean synthetic tone.

*Space*
- A small, quiet, dry room. Use only very early reflections (under 20 ms, about −25 dB).
- A room-tone bed is optional, at −65 dBFS or lower, and it cuts with the picture at 12.4 s.

*Placement*
- Mono source, panned about 25% right to sit on the coin. A very slight stereo width on the room only.

**Reference sound**

`coin_ping_v1.mp3` is attached: it is the film's existing coin strike. Match its timbre for the first strike and the two hops. You may use it as the source for those three (with small pitch and filter variations between them) and model everything else to match it.

**Levels**

| Element | Level |
|---|---|
| First strike peak | −6 dBFS |
| Nothing anywhere | above −1 dBTP |
| Chatter (4–7 s) | about −30 to −24 dBFS short-term |
| Rolling hum (7–12.4 s) | about −30 to −22 dBFS, swelling at each swing peak |

The film's mix will set the final level, so keep it clean, dry and natural.

**Deliverables**

1. `coin_track.wav`: 48 kHz, 24-bit, stereo. Exactly as long as the attached video (read its duration with ffprobe), starting at its first frame. Silent after 12.400 s.
2. Stems at the same length and format:
   - `stem_impacts.wav` (strikes and ticks);
   - `stem_rolling.wav` (chatter and hum);
   - `stem_room.wav`.
3. `coin_preview.mp4`: the clip with the track muxed in (copy the video stream, AAC 256 kb/s).
4. `cue_sheet.csv`: every sound event you placed (time, type, level in dBFS).
5. The code, as one runnable script.
6. A short report: what you did, every assumption, and the results of the checks below.

**Checks before you finish (do them, and report the numbers)**

1. **Sync.** Watch and listen to `coin_preview.mp4` in these windows: 0.80–1.00 s, 1.25–1.60 s, 3.60–4.10 s, 11.70–12.45 s.
   - For each, state where you hear the main contact sounds, and where you see the rim touch, with timestamps.
   - Anything more than one frame (42 ms) off: fix it and check again, at most three rounds.
2. **Cut.** The sound must be fully silent from 12.405 s to the end of the file.
3. **Clean.**
   - No clicks or discontinuities other than the intended strikes.
   - No clipping.
   - No aliasing: oversample the modal synthesis, or keep all partials under 20 kHz.
   - No exact repeats of any sound.
4. **Realism.** Listen as a viewer and say honestly whether any part sounds synthetic, too musical or too loud, and fix it.
