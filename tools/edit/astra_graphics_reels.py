"""Astra 6.3 Foley pass for every motion graphic in film v8 (Geoff, 15 Dec): plan, reels and zips.
Adapted from tools/edit/astra_reels.py (same 2-pop layout), but cut from the film v7 720p picture with its audio STRIPPED; the
reference audio is the narration alone, taken from each section render listed in the manifest (SECTION-A..P7 renders carry the
narration only: no music, no ElevenLabs Foley), mixed in low (-10 dB), plus the 2-pop beeps. Nothing from the assembled film's
audio (music, Foley or light-SFX stems) goes into a reel.

  python3 -I tools/edit/astra_graphics_reels.py plan    -> review/astra/v8_graphics/{events,segments,cues}.csv (+ reels table)
  python3 -I tools/edit/astra_graphics_reels.py words   -> review/astra/v8_graphics/narration_words.json (faster-whisper on the
                                                           section renders' narration, segment-local word times) + gap check
  python3 -I tools/edit/astra_graphics_reels.py build [R0x]  -> review/astra/v8_graphics/<reel>.mp4  (PART 1, from the v7 film picture)
  python3 -I tools/edit/astra_graphics_reels.py zip          -> review/astra/v8_graphics_part1..5.zip   (PART 1)
  PART 2 (the shots that change in v8; their v7 picture is never sent), once the v8 section renders exist:
  python3 -I tools/edit/astra_graphics_reels.py build part2 --picture SECTION-B=renders/P1/SECTION-B_v20.mp4 \\
      --picture SECTION-C=renders/P1/SECTION-C_v13.mp4 --picture P3B=renders/P3/P3B_v12.mp4
  python3 -I tools/edit/astra_graphics_reels.py zip part2    -> review/astra/v8_graphics_part6.zip
  --picture SECTION=path also works for PART 1 (cut that section from a newer section render, section-local time).

Event list: sfx/light/spotting_P1P2.csv + spotting_P3P7.csv rows whose note says render (the spotting was built from the
Remotion/Blender code timing and frame checks). Excluded: B-roll rows, graphics laid over moving B-roll, paper/handling events
(kept by ElevenLabs: paper slides, highlighter, stamps, pens, typing), the existing Astra windows, OPENING and COIN-END.
Segment layout in a reel (as astra_reels.py): 2.0 s black with a 1-frame white flash + 1-frame 1 kHz beep at 0.0 s (the 2-pop,
exactly 2.0 s before the segment's first frame), the segment, then 1.0 s black. Burnt in: segment id, film timecode, segment time.
"""
import csv, json, re, subprocess, sys, zipfile
from pathlib import Path
ROOT = Path('/home/user/Dawn'); OUT = ROOT / 'review/astra/v8_graphics'; OUT.mkdir(parents=True, exist_ok=True)
SCR = Path('/tmp/claude-0/s/986688174226/scratchpad/astra_v8g_cache'); SCR.mkdir(parents=True, exist_ok=True)
MANIFEST = ROOT / 'renders/FILM/manifest_20261215_1421.txt'
FILM = ROOT / 'renders/FILM/Dawn_20261215_1421_720p.mp4'
FPS, LEAD, TAIL = 24, 2.0, 1.0
PRE, POST = 0.5, 0.6          # handles around each event: the lead-in of the move and its settle
MERGE_GAP = 3.0               # merge neighbours closer than the 3 s a 2-pop + tail would cost
W, H = 960, 540               # reel picture
VO_GAIN_DB = -10              # narration reference, low
PART_MAX_S = 95.0             # returned audio part length cap: 95 s x 48 kHz x 2 ch x 3 B = 27.4 MB (< 30 MB at 24-bit)
REEL_MAX_S = 330.0            # a reel's length cap (keeps each reel's frames light in Astra's context)

# ---------------------------------------------------------------- the film's sections and the windows that are off limits
def manifest():
    secs, t = {}, 0.0
    for line in open(MANIFEST):
        p = line.split()
        if len(p) == 3 and re.fullmatch(r'[0-9.]+', p[2]) and (p[0].isupper()):
            secs[p[0]] = dict(start=t, dur=float(p[2]), file=ROOT / p[1]); t += float(p[2])
    return secs
SECS = manifest()
EXCLUDE = {  # existing Astra Foley (and the designed sections), section-local seconds
    'SECTION-A': [(124.0, 1e9, 'Astra crescendo (the singularity / intelligence explosion, 124.5 to the end; 0.5 s clearance before it)')], 'SECTION-C': [(6.5, 11.25, 'Astra actuator'), (102.3, 1e9, 'Astra coin')],
    'P2B': [(304.67, 1e9, 'Astra coin')], 'P3B': [(276.2, 1e9, 'Astra coin')], 'P4': [(76.5, 86.6, 'Astra solar panel')],
    'P7': [(238.6, 1e9, 'Astra coin')], 'OPENING': [(0, 1e9, 'designed')], 'COIN-END': [(0, 1e9, 'designed')]}

# ---------------------------------------------------------------- PART 2: shots that change in v8 (Geoff, 15 Dec)
# Their v7 picture is NOT sent. They are cut later from the v8 section renders (build part2 --picture SECTION=path). The windows are
# section-local seconds on the v7 renders (the narration timing does not change); the events are the NEW timing, read from the code
# and the plans named below: every time is "to confirm on v8" (one frame check per event on the new render before building).
V8_CHANGED = [
    dict(section='SECTION-B', a=0.0, b=634 / FPS, world='charts', render='renders/P1/SECTION-B_v20.mp4',
         label='L19 AI 2027 / AI Futures forecast chart, rebuilt (v8b: RulerSet.tsx header; no people line, no crossover)',
         events=[(0.10, 1.7, 'the time axis (2026.5-2030.5) draws on left to right with its yearly ticks ("This")'),
                 (0.88, 0.3, '"today, Dec 2026" tick appears ("scenario")', 'text'),
                 (3.12, 0.4, 'the white premise pin drops on 2027 ("2027")'),
                 (5.92, 0.3, '"AI as good as the best researchers, 2027" lands ("best")', 'text'),
                 (7.14, 0.8, 'the y axis "thinking work, cubes a year" comes up with the machine line ("within")'),
                 (7.34, 2.6, 'the pen draws the machine line (cool, dashed from today) and it leaves the top of the plot (arrow); SIMULATION tag'),
                 (8.00, 0.3, '"machine thinking work" and "about 40 cubes a year by 2029, off this scale" land ("two")', 'text'),
                 (9.12, 0.35, 'the dashed superintelligence tick drops at 2028.68 ("super"); its label lands'),
                 (11.58, 0.3, 'EXPERT FORECAST strip title and tag come in ("follows")', 'text'),
                 (12.50, 0.4, 'row 1: the 2027 band lands above the pin (second "2027")'),
                 (15.29, 1.05, 'row 2: five forecasters\' dots drop in one by one (snap), about 0.2 s apart: 15.29, 15.5, 15.7, 15.9, 16.1 ("Futures")'),
                 (15.75, 0.3, 'row 2 label lands ("whose")', 'text'),
                 (16.10, 0.8, 'a faint guide draws down from the strip to the superintelligence tick ("forecasts")'),
                 (19.12, 2.05, 'the slip: a faint copy of the machine line and the superintelligence tick slides 2 years right and fades by about 21.2 ("slips")'),
                 (22.00, 0.8, 'hand-off: the B1 layer fades; the axis stays ("I built")', 'text'),
                 (23.64, 1.0, 'the axis zooms out to 2040 and becomes the run chart\'s axis ("years to 2040")'),
                 (24.00, 1.9, 'the pen draws the typical run to 2040 (as in v7)')]),
    dict(section='SECTION-C', a=1006 / FPS, b=1094 / FPS, world='machines', render='renders/P1/SECTION-C_v13.mp4',
         label='C7a cost share under L31 "The joints alone ...": the Apollo humanoid now turns (CostShare.tsx, tools/blender/apollo_turn.py)',
         events=[(0.00, 3.67, 'the Apollo humanoid on black turns slowly from left 3/4 to right 3/4 (-45 to +45 deg, eased in and out over the shot), slow push in'),
                 (0.14, 0.6, 'the joint rings light one by one, 0.05 s apart (far-side joints dimmer) ("joints")'),
                 (0.55, 0.8, 'the parts-bill bar draws and hairlines run from the joints to it ("make")'),
                 (0.80, 0.95, 'the joints\' machined-steel share fills to half (rack-toothed steel texture, a slow light sweep)'),
                 (1.44, 0.3, '"half" lands ("half")', 'text'),
                 (3.67, 0.0, 'hard cut into the fleet shot on "Once" (segment end)', 'text')]),
    dict(section='P3B', a=4260 / FPS, b=4954 / FPS, world='maps', render='renders/P3/P3B_v12.mp4',
         label='L83 "firsts" gallery: one camera glide along a rail of years past six image panels; camera timing changed (Firsts.tsx camX, MOVE 1.15 s)',
         events=[(0.00, 0.7, 'the gallery opens: the camera drifts in along the year rail; EXPERT FORECASTS mark', 'text'),
                 (0.88, 0.3, 'arrives at panel 1 (Mar 2032, liver cells; photo) as "Around" starts; the year rail draws on'),
                 (6.90, 1.2, 'glide to panel 2 (Oct 2033, blood samples; footage); fastest 7.2-7.8, arriving about 8.1'),
                 (11.75, 1.3, 'glide to panel 3 (May 2034, pancreatic islet; photo); fastest 12.0-12.75, arriving about 13.0'),
                 (17.50, 1.25, 'glide to panel 4 (Feb 2036, heart-muscle microtissue; footage); fastest 17.8-18.45, arriving about 18.75'),
                 (19.90, 1.35, 'glide to panel 5 (Sep 2038, HIV on a T cell; photo); fastest 20.2-20.95, arriving about 21.25'),
                 (23.50, 1.4, 'glide to panel 6 (Jun 2040, cancer cells; photo); fastest 23.8-24.6, arriving about 24.9'),
                 (27.88, 1.0, 'the camera keeps drifting at its floor speed; cut to the deaths-averted chart at the segment end', 'text')]),
    dict(section='SECTION-C', a=2024 / FPS, b=2455 / FPS, world='charts', render='renders/P1/SECTION-C_v13.mp4',
         label='C11 odds strip under L35: 4 more rows (10-70%) on "among the most optimistic", every row a flipping Blender coin sprite (OddsStrip.tsx; review/v8/odds_preview.mp4)',
         events=[(0.00, 0.3, 'the strip is up from the first frame, after the site clip', 'text'),
                 (0.92, 0.5, 'a haze of possible answers covers the whole strip ("calculate")'),
                 (4.21, 0.9, 'the three lab leaders\' names land, 0.3 s apart ("people")', 'text'),
                 (5.57, 1.05, 'four more rows (Hinton, Bengio, Christiano, Kokotajlo; estimates within 10-70%) land one by one at 44 px spacing, 0.25 s apart (5.57, 5.82, 6.07, 6.32), ordered by estimate toward doom, each with its own coin flipping end over end and never stopping ("among")'),
                 (7.97, 0.8, 'the four rows recede; the leaders\' coins and ranges land 0.3 s apart (8.17, 8.47, 8.77), each coin flipping ("estimates")'),
                 (7.97, 3.56, 'the haze closes onto the 10-25% band ("estimates" to "four")'),
                 (9.17, 0.6, 'a row of 20 coins along the strip fades up ("one" - 0.6)'),
                 (9.77, 1.76, 'the strip\'s coins (one per 5 points): the first two turn over to the skull face and stay; the next three (10-25%) keep turning, never settling; the rest stay still ("one" to "four")'),
                 (13.83, 0.3, 'bridge mark lands at about 0 ("bridge")'),
                 (14.63, 0.3, 'airliner mark lands at about 0 ("airliner")'),
                 (16.41, 1.5, 'the band\'s edges loosen (dashed) and breathe ("not fixed yet")'),
                 (17.96, 0.0, 'segment end: the coin scene (already Astra Foley) starts at 102.3', 'text')]),
]

# ---------------------------------------------------------------- B-ROLL AMBIENCE pass (Geoff, 15 Dec): every real-footage shot
# Shots = the spotting's broll rows (+ the cold open's three footage shots before its Foley segment at 23.6 s). Picture: the v7 film,
# except the shots that changed in v8 (rendered from the current code at 960x540 into review/astra/v8_graphics/spans/).
BROLL_EXCLUDE = {**{k: v for k, v in EXCLUDE.items() if k != 'OPENING'}, 'OPENING': [(23.6, 1e9, 'cold open Foley segment (designed) from 23.6')],
                 'P2A': [(97.0, 100.42, 'catastrophe burst (BURSTS pass)')],
                 'P7': [(238.6, 1e9, 'Astra coin'), (235.667, 238.6, 'reversed burst (BURSTS pass)'), (214.22, 222.69, 'the close: the dawn render, music only')]}
BROLL_EXTRA = [('OPENING', 10.5, 2.375, 'a real office at work, real time (Pixabay 38919, v8: real speed)', 'real-time footage'),
               ('OPENING', 12.875, 3.833, 'control room, P1-003 (generated clip, slow 2.5D)', 'generated clip'),
               ('OPENING', 16.708, 3.708, 'robotic flame-cutting of steel girders (FERROFLEX, real footage, slow push)', 'real-time footage')]
# v8 picture changes inside B-roll rows: (section, v7 row time) -> the v8 shots [(start, end, description, kind)] (cuts measured on the span renders)
BROLL_V8 = {
    ('P3B', 115.42): [(115.417, 116.917, '1931 NCI immunology lab photo (public domain), slow plain push', 'still photo'),
                      (116.917, 118.708, '1931 NCI metabolism lab photo (public domain), slow plain push', 'still photo'),
                      (118.708, 122.042, 'EEG recording clip (Pixabay 40353)', 'real-time footage')],
    ('P2B', 263.45): [(263.458, 266.042, 'preschool: a teacher and children playing on the floor (Pixabay 185023, real time), under "Anyone who wants a job is guaranteed one,"', 'real-time footage'),
                      (266.042, 268.667, 'NPS trail crew at work on the Grand Canyon North Rim (photo, very slow plain push), cut 2 frames before "because"', 'still photo'),
                      (268.667, 273.208, 'Juneau, Alaska, from above (photo)', 'still photo')],
    ('P7', 229.52): [(229.5, 233.917, 'a city crowd walking at sunset past park railings (p7/crowd_84973, real time), L147 "share in what the machines produce"', 'real-time footage')],
    ('P5', 101.26): [(101.25, 109.75, 'a real neonatal unit: a nurse at an open incubator, shot through the incubator row (Pixabay 66598, real speed)', 'real-time footage')],
}
BROLL_KIND = [(r'photo|\bstill\b|mosaic|\bSEM\b|histology|slide, slow push|EPIC|spectrum visual', 'still photo'),
              (r'time-lapse', 'time-lapse'), (r'HappyWan|Midjourney clip|concept clip|generated', 'generated clip'),
              (r'NASA|DoD|ISS|LRO|Landsat|PBS|Willett|Lorach|Pinatubo|Artemis|Orion|RASSOR|Dextre|ER-2|archival|Earth limb', 'archival / agency footage')]
def broll_kind(text):
    for rx, k in BROLL_KIND:
        if re.search(rx, text, re.I): return k
    return 'real-time footage'
BROLL_PENDING = []   # (section, a, b): spans waiting for a go (none now)

def broll_segments(ev):
    shots = []
    for e in ev:
        if e['cls'] != 'broll' and not (e['cls'] == 'v8-part2' and False): continue
        sec, t, d = e['section'], e['t'], e['d']
        v8 = BROLL_V8.get((sec, round(t, 2)))
        if v8: shots += [dict(section=sec, t=a, d=b - a, event=x, kind=k, v8=True, hint='') for a, b, x, k in v8]; continue
        hint = e['note'].split(';', 1)[1].strip() if ';' in e['note'] else ''
        hint = '' if hint.startswith('B-roll') or hint == '—' else hint
        shots.append(dict(section=sec, t=t, d=d, event=e['event'], kind=broll_kind(e['event']), v8=False, hint=hint))
    shots += [dict(section=a, t=b, d=c, event=x, kind=k, v8=a == 'OPENING' and b == 10.5, hint='') for a, b, c, x, k in BROLL_EXTRA]
    out = []
    for sec in SECS:
        E = sorted([x for x in shots if x['section'] == sec], key=lambda x: x['t'])
        cur = None
        for x in E:
            a, b = x['t'], x['t'] + x['d']
            for ea, eb, _ in BROLL_EXCLUDE.get(sec, []):           # clip each shot to the allowed time
                if ea <= a < eb: a = eb
                if ea < b <= eb or (a < ea < b): b = min(b, ea)
            if b - a < 0.3: continue
            x['t'], x['d'] = round(a, 4), round(b - a, 4)
            a0 = max(0.0, a - 0.25); b0 = min(SECS[sec]['dur'], b + 0.25)
            for ea, eb, _ in BROLL_EXCLUDE.get(sec, []):
                if ea < b0 <= eb + 0.25 and ea >= b - 1e-6: b0 = min(b0, ea)
                if eb > a0 and eb <= a + 1e-6: a0 = max(a0, eb)
            if cur and a0 - cur['b'] < 1.5 and x['v8'] == cur['shots'][-1]['v8']: cur['b'] = max(cur['b'], b0); cur['shots'].append(x)   # v8 shots: own segment (own picture)
            else: cur = dict(section=sec, a=a0, b=b0, shots=[x]); out.append(cur)
    for sg in out:
        sg['a'] = round(round(sg['a'] * FPS) / FPS, 4); sg['b'] = round(round(sg['b'] * FPS) / FPS, 4)
        sg['ev'] = [dict(section=sg['section'], t=x['t'], d=x['d'], event=f"SHOT {x['event']} [{x['kind']}]" + (f" (suggested: {x['hint']})" if x['hint'] else '')
                         + (' [v8 picture]' if x['v8'] else ''), light_sid='-', under_speech='y', note='broll', cls='astra', world='broll') for x in sg['shots']]
        sg['el'] = [dict(section=sg['section'], t=e['t'], d=e['d'], event='graphic over the footage: ' + e['event'], light_sid='-', under_speech='y', note='',
                         cls='silent-text', world='broll') for e in ev if e['section'] == sg['section'] and e['cls'] == 'broll-overlay' and sg['a'] <= e['t'] < sg['b']]
        sg['world'] = 'broll'
    return out

# ---------------------------------------------------------------- BURSTS pass: the payoff bursts B2 and B3 (docs/v8/payoffs_plan.md)
# Tick times = every change of picture inside the burst, measured on the span renders of the current code (no tick on the first frame;
# B2: none on the last change, the hand-off to the Earth; B3: none on the iris; the coin's Foley starts at 238.625). Gains as the plan.
BURSTS = [dict(section='P2A', a=2330 / FPS, b=2417 / FPS, label='B2 catastrophe burst (P2-010a, Catastrophe.tsx SHOTS; hand-off to the Earth at 100.458)', gain='rising',
               ticks=[f / FPS for f in (2351, 2361, 2372, 2381, 2388, 2396)],
               silent=[(2338 / FPS, 'the burst cuts in (first frame of the burst): no tick'), (2411 / FPS, 'hand-off to the Earth (the last change): no tick, and nothing after it')]),
          dict(section='P7', a=5650 / FPS, b=5727 / FPS, label='B3 reversed burst at the close (P7-027a, Close.tsx IRIS 12 f, HOLDS_REV, COIN_AT 238.625)', gain='falling',
               ticks=[f / FPS for f in list(range(5668, 5697, 2)) + [5699, 5702, 5705, 5708, 5711, 5714, 5717, 5721]],
               silent=[(5656 / FPS, 'the chamber irises into the circle (12 frames): no tick'), (5727 / FPS, 'the coin (238.625): its own Astra Foley; nothing at or after this frame')])]

# ---------------------------------------------------------------- ZIP 11 (Geoff 15 Dec; built only on the coordinator's go)
# (1) the fusion footage as a proper Foley feature (it was B-roll ambience or nothing); (2) the shots another agent is changing now,
# re-rendered from the code. Placement prefers Z11: inside a Z11 window every earlier segment's audio is muted (tools/edit/
# astra_graphics_track.py). Times are v7 estimates from the code's cues and the word timings; on the go they are measured on the span
# renders (cuts) and written here before `plan`.
Z11_READY = True
Z11 = [   # times measured on the span renders of the current code (cuts by frame difference)
    dict(section='P4', a=5685 / FPS, b=5776 / FPS, world='fusion', kind='feature',
         label='P4-026a, L101 "Fusion is the longer-term prize.": the National Ignition Facility target bay (real footage, F13 NIF, a slow camera push)',
         events=[(0.0, 3.79, 'SHOT the target bay: a vast, clean hall of laser beam tubes, the target chamber and platforms; the camera pushes in slowly and steadily the whole shot [real-time footage, slow push]')]),
    dict(section='P4', a=5894 / FPS, b=6048 / FPS, world='fusion', kind='feature',
         label='P4-028, L101 "The hard parts are holding a plasma many times hotter than the Sun\'s core": plasma in a tokamak (real footage, F12, fixed in-vessel camera)',
         events=[(0.0, 0.92, 'the dark vessel: inner wall tiles and the central column, a faint glow'),
                 (0.92, 0.42, 'breakdown: the plasma forms in a few bright, ragged flashes (picture changes at 0.92, 0.96, 1.00, 1.17, 1.33)'),
                 (1.33, 5.08, 'the plasma ring burns steadily, pink-violet and cyan, slowly brightening; the camera does not move'),
                 (1.9, 1.4, 'thermometer overlay rises to 150 million C (graphic over the footage)', 'text'),
                 (3.2, 0.4, "the Sun's core mark at 15 lands (graphic over the footage)", 'text'),
                 (6.42, 0.0, 'cut to the AI-steered tokamak render (segment end)', 'text')]),
    dict(section='P4', a=2884 / FPS, b=3033 / FPS, world='broll', kind='broll',
         label='P4 sodium slot (v8): 012a a GM sodium-ion cell (still, held dead), then 012 the battery yard (still, held dead)',
         events=[(0.0, 1.667, 'SHOT a real GM sodium-ion battery cell (photo, held dead) [still photo]'),
                 (1.667, 4.542, 'SHOT a battery storage yard (photo, held dead) [still photo]')]),
    dict(section='P4', a=4335 / FPS, b=4380 / FPS, world='broll', kind='broll',
         label='P4-019 (v8): pilotless helicopter stringing power lines, the clip now plays REVERSED (p4/mjv_stringing_rev.mp4, generated clip)',
         events=[(0.0, 1.875, 'SHOT a pilotless helicopter stringing lines over a valley, the clip played in reverse [generated clip]: rotor sound must not betray the reversal (a steady, distant rotor; no spot sounds that only make sense forwards)')]),
    dict(section='P6', a=4988 / FPS, b=5161 / FPS, world='broll', kind='broll',
         label='P6-022b (v8): the boulder is gone; a rock crusher (erw_crusher_v8) then, 0.4 s before "Grind", rock dust in gloved hands (erw_flour_v8); the grind-ladder graphic over both',
         events=[(0.0, 4.5, 'SHOT a mobile rock crusher at work in a quarry, dust rising [real-time footage]'),
                 (4.5, 2.708, 'SHOT rock dust poured through gloved hands, close [real-time footage]'),
                 (0.3, 6.6, 'grind ladder and its readout (6 m2 up to 484 m2 and beyond) over the footage (graphic, unchanged timing)', 'text')]),
    # P4 graph smoothing (Charts.tsx Bet, WhKg): ends of moves eased; measured shifts over 2 frames -> re-cut the whole PART 1 segment
    dict(section='P4', a=1261 / FPS, b=1684 / FPS, world='charts', kind='recut', recut_of='R04-15',
         label='P4 re-cut of R04-15 (Bet: the CO2 chart and the bet): moves smoothed in v8; the bet shading now starts 4-5 frames earlier and settles 3 frames later'),
    dict(section='P4', a=3054 / FPS, b=3147 / FPS, world='charts', kind='recut', recut_of='R04-17',
         label='P4 re-cut of R04-17 (WhKg: battery energy per kilogram): the dot fills are now one smooth move each (0.8 s and 1.2 s), ends up to 22 frames later'),
    # P7 sun-lens planet re-fitted into its ring (Lens.tsx), inside R06-11: v7 window; the span is rendered from the shifted v8 code
    # (review/v8/p7_vo_shift.json: P7 +2.291667 s after 78.673), the reel builder seeks with that shift
    dict(section='P7', a=3918 / FPS, b=4398 / FPS, world='maps', kind='recut', recut_of='R06-11 (the sun-lens part)',
         label='P7 re-cut of the sun-lens part of R06-11 (Lens.tsx): the planet image now re-fitted into the Einstein ring'),
]
FROZEN = OUT / 'frozen_zip1_10'   # segments/cues/reels as sent in zips 1-10: never re-planned (the spotting has moved on since)
# ---------------------------------------------------------------- ZIP 12 / 13 (the director's inventory, review/astra/INVENTORY_v8.md)
# Z12 CHAPTER IDENTITY: one sound for every Part card (arrival, hold, exit). Z13 GRAPHICS OVER FOOTAGE: the overlays that move (until now
# silent: "nothing over B-roll") and the rush-hour footage under the P5 Gap Ruler, which no pass covered. Both ADD to earlier passes
# (no supersede). Windows measured on span renders of the current code (spans/z12, spans/z13).
CARD = lambda sec, b, exit_at, title: dict(section=sec, a=0.0, b=b, world='chapter', kind='card', label=f'{sec} Part card: "{title}" (Earth limb in heat vision, title, the film ruler)',
    events=[(0.0, 0.7, 'the card fades up out of black: the Earth\'s limb in heat vision, the title and the ruler'),
            (0.7, exit_at - 0.7, 'hold (the music plays the card\'s tone)', 'text'),
            (exit_at, b - exit_at, 'the card\'s exit: the heat cools and the frame drifts down a touch (cool-down and micro-descent) into the next shot')])
Z12 = [CARD('P2A', 6.5, 4.0, 'Part Two: The Takeoff and the Pact'), CARD('P3A', 6.5, 3.5, 'Part Three: The Mind'), CARD('P4', 5.0, 3.5, 'Part Four: The Engine'),
       CARD('P5', 5.0, 3.5, 'Part Five: The Hands'), CARD('P6', 5.2, 3.5, 'Part Six: The Home'), CARD('P7', 119 / FPS, 3.5, 'Part Seven: The Ending')]
Z13 = [
    dict(section='P3B', a=13.0, b=17.4, world='overlay', kind='overlay', label='P3B L75 Debug footage (mosquito trays and cages) with its machine-vision overlay',
         events=[(0.22, 2.6, 'the "14.4 million" males counter runs over the footage'), (0.92, 0.0, 'cut (footage: B-roll bed already covers it)', 'text'),
                 (2.33, 0.0, 'cut', 'text'), (3.33, 0.0, 'cut', 'text'),
                 (3.42, 0.7, 'a machine-vision scan line crosses the cage'), (3.47, 0.8, 'detection boxes snap onto each mosquito, male/female flags')]),
    dict(section='P3B', a=86.5, b=89.3, world='overlay', kind='overlay', label='P3B bedside still at 3 a.m.: messages arrive on the phone (screen in code)',
         events=[(0.2, 0.4, "the parent's message appears on the phone"), (0.7, 1.9, 'replies arrive in Swahili, Hindi, Spanish: three arrivals')]),
    dict(section='P4', a=191.7, b=193.6, world='overlay', kind='overlay', label='P4 real wafer photo, slow push, with "4,500x" counting in over it',
         events=[(0.23, 1.4, 'the "4,500x" figure counts in over the wafer')]),
    dict(section='P5', a=1926 / FPS, b=2144 / FPS, world='overlay', kind='overlay+broll', label='P5 L111 rush-hour street (real footage, no sound in any pass until now) with the Gap Ruler over it',
         events=[(0.0, 9.08, 'SHOT a busy city crossing at rush hour seen from above: cars, a cyclist, crowds crossing [real-time footage]'),
                 (0.3, 0.7, 'the Gap Ruler fades in over the footage'), (6.42, 1.2, 'the ruler\'s cursor slides to 2029')]),
]
# Z12B (zip 14): the Part One card ("The Two Crossovers", OPENING 44.5-48.9, after the title; Astra's R14 notes: it was not in reel R14).
# Same chapter identity; reference: R14_reference_card_P2A.wav (the P2A card as Astra voiced it), in zip 14.
Z12B = [dict(section='OPENING', a=1050 / FPS, b=1174 / FPS, world='chapter', kind='card', label='OPENING Part One card: "The Two Crossovers" (the last card of the cold open, after the title)',
             events=[(0.75, 0.6, 'the card fades up out of black: the Earth\'s limb in heat vision, the title and the ruler'),
                     (1.35, 2.15, 'hold (the score plays the card\'s tone)', 'text'),
                     (3.5, 1.25, 'the card\'s exit: the heat cools and fades'),
                     (4.75, 0.42, 'dissolve into the classroom footage of SECTION-A (its B-roll bed takes over there)', 'text')])]
# Z19 (zip 19): SECTION-A 95.000-108.958 rebuilt (a new typeset paper page, the A13 chart rebuilt, the campus clip trimmed at its head).
# Supersedes the old R03-03 and the campus part of R09-03 inside its windows (astra_graphics_track.py, like Z11). Cuts measured on the
# span render (spans/z19); chart times from the code (coordinator, 15 Dec).
Z19 = [dict(section='SECTION-A', a=2280 / FPS, b=2536 / FPS, world='charts', kind='recut', label='SECTION-A A12-A13 rebuilt: the typeset Anthropic report page (paper: ElevenLabs), then the A13 chart: Claude\'s share of the work, the staff bars and the new cool "about 43,000 agents" bar',
             events=[(0.0, 5.75, 'the typeset report page ("Evidence from scaling agents at Anthropic"): paper slide and highlighter are ElevenLabs', 'text'),
                     (5.75, 1.0, 'cut to the A13 chart: the line climbs from under 1 % (Feb 2026) to 26 % (Aug 2026), points riding it'),
                     (6.39, 0.3, 'staff bar 1 lands (about 2,900)'), (6.69, 0.3, 'staff bar 2 lands (about 5,300)'),
                     (7.03, 0.9, 'the cool "about 43,000 agents" bar rises, packed with machine minds, while the scale zooms out'),
                     (7.93, 2.74, 'hold: the minds in the agents bar shimmer', 'text')]),
       dict(section='SECTION-A', a=2536 / FPS, b=2615 / FPS, world='broll', kind='broll', label='SECTION-A data-campus aerial (clip), now trimmed at its head (B-roll bed re-cut)',
             events=[(0.0, 3.29, 'SHOT a data-centre campus from the air: long halls, cooling plant, a road [real-time footage]')])]
EXTRA = [('Z12', 'chapter', Z12, 'z12'), ('Z13', 'overlay', Z13, 'z13'), ('Z12B', 'chapterb', Z12B, 'z12'), ('Z19', 'a13_', Z19, 'z19')]

# ---------------------------------------------------------------- ZIP 14+: ROOM TONE (Geoff said yes, 15 Dec)
# A faint, neutral room presence under the code-built scenes so cuts from footage beds to graphics never drop to digital silence. Whole
# sections (minus the exclusions) in segments of at most ROOM_SEG_S, split at shot boundaries; Astra renders each section's tone as ONE
# continuous signal and slices it at the segment boundaries (seamless joins). Picture: every section rendered from the current code at
# 480x270 (spans/room/<SECTION>_0.mp4; P7 on the v8 clock, cut with the VO shift; P7 is split at the shift point). Returns: 16-bit.
ROOM_READY = True
ROOM_SEG_S, ROOM_PART_S, ROOM_REEL_S = 140.0, 150.0, 560.0     # 150 s x 48 kHz x 2 ch x 2 B = 28.8 MB
ROOM_EXCLUDE = {'SECTION-A': [(124.0, 1e9, 'the crescendo (Astra)')], 'SECTION-C': [(6.5, 11.25, 'the actuator (Astra)'), (102.3, 1e9, 'the coin (Astra)')],
                'P2A': [(97.0, 100.75, 'the catastrophe burst and its dead stop (designed)')], 'P2B': [(304.667, 1e9, 'the coin (Astra)')],
                'P3B': [(276.2, 1e9, 'the coin (Astra)')], 'P4': [(76.5, 86.6, 'the solar panel (Astra)')],
                'P7': [(214.22, 222.69, 'the dawn close (music only, by design)'), (235.667, 1e9, 'the reversed burst and the coin (designed / Astra)')]}
ROOM_SECTIONS = ['SECTION-A', 'SECTION-B', 'SECTION-C', 'P2A', 'P2B', 'P3A', 'P3B', 'P4', 'P5', 'P6', 'P7']
ROOM_SPLIT = {'P7': [78.673]}         # the P7 re-recording: picture shift starts here

def room_zones(sec, a, b):
    """zones inside [a, b]: FOOTAGE (a B-roll bed plays there: no room tone; crossfade at the cut), PAPER (warm), COOL (minds, machines),
    GRAPHICS (neutral: warm or cool by the picture's ink). From the frozen B-roll cue windows, zips 11 and 13 footage, the ElevenLabs
    paper rows and the PART 1 segment worlds."""
    C = list(csv.DictReader(open(FROZEN / 'cues.csv'))); SG = {r['segment']: r for r in csv.DictReader(open(OUT / 'segments.csv'))}
    foot = [(float(c['section_s']), float(c['section_s']) + float(c['duration_s'])) for c in C if c['section'] == sec and c['event'].startswith('SHOT ')]
    foot += [(float(r['section_in_s']), float(r['section_out_s'])) for r in SG.values() if r['section'] == sec and r['batch'] in ('Z11', 'Z13') and r['world'] in ('broll', 'fusion', 'overlay')]
    if sec == 'P4': foot = [x for x in foot if not (abs(x[0] - 245.583) < 0.1)] + [(245.583, 252.0), (236.875, 240.667)]
    pe = []                         # paper scenes: clusters of ElevenLabs paper rows (gaps under 5 s), on the v7 clock
    for e in csv.DictReader(open(OUT / 'events_all.csv')):
        if e['section'] != sec or e['class'] != 'el-paper': continue
        t0 = float(e['section_s']) - (2.291667 if sec == 'P7' and float(e['section_s']) >= 78.673 + 2.29 else 0.0)
        pe.append((t0, t0 + max(1.0, float(e['duration_s']))))
    paper = []
    for x0, x1 in sorted(pe):
        if paper and x0 - paper[-1][1] < 5.0: paper[-1][1] = max(paper[-1][1], x1 + 1.0)
        else: paper.append([x0 - 0.5, x1 + 1.0])
    cool = [(float(r['section_in_s']), float(r['section_out_s'])) for r in SG.values() if r['section'] == sec and r['batch'] == 'PART1' and r['world'] in ('minds', 'machines')]
    grid = sorted({a, b} | {round(x, 3) for iv in foot + paper + cool for x in iv if a < x < b})
    out = []
    for x0, x1 in zip(grid, grid[1:]):
        m = (x0 + x1) / 2
        z = 'FOOTAGE' if any(p <= m < q for p, q in foot) else 'PAPER' if any(p <= m < q for p, q in paper) else 'COOL' if any(p <= m < q for p, q in cool) else 'GRAPHICS'
        if out and out[-1][2] == z: out[-1][1] = x1
        else: out.append([x0, x1, z])
    out = [o for o in out if o[1] - o[0] > 0.04]
    merged = []                     # no flicker: a non-footage zone under 2 s takes its previous neighbour's shade
    for o in out:
        if merged and o[2] != 'FOOTAGE' and merged[-1][2] != 'FOOTAGE' and (o[1] - o[0] < 2.0 or merged[-1][2] == o[2]): merged[-1][1] = o[1]
        else: merged.append(o)
    return merged

def room_segments():
    segs = []
    for sec in ROOM_SECTIONS:
        dur = SECS[sec]['dur']; ex = sorted(ROOM_EXCLUDE.get(sec, []))
        spans, t = [], 0.0
        for ea, eb, _ in ex:
            if ea > t: spans.append((t, min(ea, dur)))
            t = max(t, eb)
        if t < dur: spans.append((t, dur))
        for sa, sb in spans:
            cuts = [x for x in ROOM_SPLIT.get(sec, []) if sa < x < sb]
            pieces, s0 = [], sa
            for c in cuts + [sb]: pieces.append((s0, c)); s0 = c
            for pa, pb in pieces:
                n = max(1, int(-(-(pb - pa) // ROOM_SEG_S)))
                bounds = [pa + (pb - pa) * k / n for k in range(n + 1)]
                for x0, x1 in zip(bounds, bounds[1:]):
                    x0f, x1f = round(round(x0 * FPS) / FPS, 4), round(round(x1 * FPS) / FPS, 4)
                    zs = room_zones(sec, x0f, x1f)
                    ev = [dict(section=sec, t=round(z0, 3), d=round(z1 - z0, 3), event={'FOOTAGE': 'FOOTAGE: a B-roll bed plays here; NO room tone (cross-fade out at the cut in, back in at the cut out)',
                          'PAPER': 'PAPER / HUMAN scene: WARM room tone', 'COOL': 'MACHINE graphics (minds, machines): COOL room tone',
                          'GRAPHICS': 'GRAPHICS: room tone, warm or cool by the picture (ember/paper/people = warm, machine ink = cool, otherwise neutral)'}[z],
                          light_sid='-', under_speech='y', note='room', cls='astra', world='room') for z0, z1, z in zs]
                    fade = []
                    if any(abs(x0f - ea) < 0.05 or abs(x0f - eb) < 0.05 for ea, eb, _ in ex): fade.append((x0f, 'fade IN over 1.0 s from nothing (an exclusion ends here)'))
                    if any(abs(x1f - ea) < 0.05 for ea, eb, _ in ex): fade.append((x1f - 1.0, 'fade OUT to nothing over 1.0 s (an exclusion starts at the segment end)'))
                    ev += [dict(section=sec, t=round(t0, 3), d=1.0, event=x, light_sid='-', under_speech='y', note='room', cls='silent-text', world='room') for t0, x in fade]
                    segs.append(dict(render=None, section=sec, a=x0f, b=x1f, ev=[e for e in ev if e['cls'] == 'astra'], el=[e for e in ev if e['cls'] != 'astra'],
                                     world='room', label=f'{sec} room tone {x0f:.2f}-{x1f:.2f}', kind='room'))
    for sg in segs:
        f = SPAN_DIR / 'room' / f"{sg['section']}_0.mp4"
        if f.exists(): sg['render'] = f.relative_to(ROOT).as_posix()
    return segs

VO_SHIFT = ROOT / 'review/v8/p7_vo_shift.json'   # {"P7": [[from_s, shift_s]]}: v8 picture = v7 section time + shift after from_s
def pic_shift(sec, a):
    if not VO_SHIFT.exists(): return 0.0
    return sum(float(sh) for fr, sh in json.load(open(VO_SHIFT)).get(sec, []) if a >= float(fr))

# ---------------------------------------------------------------- classification
EL_IDS = {'paper_slide', 'hl_stroke', 'highlighter', 'stamp', 'stamp_run', 'pen_sign', 'pen_write', 'paper_riffle', 'type_soft', 'phone_tap'}
# graphics that borrowed a paper sound id in the light pass but are motion graphics, not paper handling (section, time)
EL_TO_ASTRA = {('SECTION-B', 18.96), ('P2A', 136.12), ('P2A', 189.53), ('P2B', 45.05), ('P2B', 246.90), ('P3A', 100.56),
               ('P4', 13.33), ('P4', 29.07), ('P6', 91.00), ('SECTION-B', 60.25)}
PAPER_RX = re.compile(r'on the table|camera moves to p\.|camera to p\.|time horizon 1\.1 page|down the page|pans to the (nsa|labs|companies)|'
                      r'lifts? off (the page|as a slip)|drops onto its date|highlighter|charter|clause|ballot|letter|signature|'
                      r'ticks?: |the four domestic clauses|record \(paper\)|the x goes in the box|ticks the other', re.I)
# words and numbers landing on screen: silent by design (the voice carries them; a tick on every label would be busy)
TEXT_RX = re.compile(r'^"[^"]+"( figure)? (lands|snaps in|wipes in|counts in)|^"[^"]+" share meter|\blabels?\b|tags? lands?|^bracket|bracket (snaps|runs|")|'
                     r'title card in|names land|gap label|lands at the head|record marked|^bracket', re.I)
OVER_BROLL_RX = re.compile(r'overlay on broll|overlay on footage|label over broll|move on photo', re.I)
WORLDS = {
    'cubes':    'Work cubes and solid blocks: voxels, cubes, discs, halls, ore blocks, squares, pills that stack and settle',
    'minds':    'Minds, networks and relays: the AI minds, generations, creatures, lattices, threads, nodes, swarms, cohorts',
    'charts':   'Charts, rulers and counters: lines and areas drawing, bars rising, counters, markers, labels, rulers, calendars',
    'maps':     'Maps, Earth and camera flights: maps, globe, heat layers, zooms, the solar system',
    'machines': 'Machines and science renders: robot arms, production lines, chips and dies, plasma, cells, tanks, vials, satellites'}
KW = [('maps', r'\bmap\b|world|earth|globe|continent|orbit|planet|\bsun\b|moon|terrain|europe|asia|china|india|pakistan|bangladesh|'
               r'phoenix|new guinea|solar system|heliopause|cities|launch sites|hubs|clusters|stations|wastewater sensor|airport|terminator|pacific'),
      ('machines', r'robot|\barms?\b|kuka|actuator|\bchip|\bdies?\b|laser|plasma|coil|magnet|tank|bubble|melt|anode|vial|servicer|'
                   r'satellite|sensor box|gauge|molecule|protein|helic|virion|dna|brain|tomogram|virtual cell|catalyst|perovskite|atom|'
                   r'interferometer|wafer|via|copper|cooling channels|reactor|camera on its bracket|production line|cage'),
      ('minds', r'mind|network|relay|generation|lattice|thread|creature|tentacle|swarm|node|tree|branch|cohort|query|copies|trace|'
                r'drift|wall of|cards?\b|camps'),
      ('cubes', r'cube|voxel|block|square|disc|\bhalls?\b|seats|pills?\b|bale')]
SID_WORLD = {**{k: 'cubes' for k in ('voxel_pour', 'cube_settle', 'voxel_flight', 'cube_cascade', 'cube_land', 'grit_crunch', 'token_stack', 'pill_cascade')},
             **{k: 'minds' for k in ('relay_click', 'shimmer', 'data_shimmer', 'network_pulse', 'pulse_low', 'clamp_snap')},
             **{k: 'machines' for k in ('servo', 'bubbling_flow', 'vial_clink')},
             **{k: None for k in ('air_whoosh', 'air_whoosh_soft', 'air_whoosh_long')}}   # camera moves: no vote unless a keyword says

def world_of(text, sid):
    t = text.lower()
    for w, rx in KW:
        if re.search(rx, t): return w
    return SID_WORLD.get(sid, 'charts')

def load_events():
    ev = []
    for f in ('spotting_P1P2.csv', 'spotting_P3P7.csv'):
        for r in csv.DictReader(open(ROOT / 'sfx/light' / f)):
            sec, t, d = r['section'], float(r['time_s']), float(r['duration_s']); note = r['note']; text = r['event']
            kind = note.split(';')[0].strip().lower()
            e = dict(section=sec, t=t, d=d, event=text, light_sid=r['sound_id'], under_speech=r['under_speech'], note=note)
            ex = [x for x in EXCLUDE.get(sec, []) if x[0] <= t < x[1]]
            if ex: e['cls'] = 'skip:' + ex[0][2]
            elif kind.startswith('broll'): e['cls'] = 'broll'
            elif 'left silent on purpose' in note or 'burst_tick' in note: e['cls'] = 'skip:designed'
            elif OVER_BROLL_RX.search(note): e['cls'] = 'broll-overlay'
            elif (sec, t) in EL_TO_ASTRA: e['cls'] = 'astra'
            elif TEXT_RX.search(text): e['cls'] = 'silent-text'
            elif r['sound_id'] in EL_IDS or PAPER_RX.search(text): e['cls'] = 'el-paper'
            else: e['cls'] = 'astra'
            e['world'] = world_of(text, r['sound_id'])
            ev.append(e)
    for e in ev:                              # inside a v8-changed shot: its v7 timing is not used (PART 2 has its own events)
        if any(w['section'] == e['section'] and w['a'] - 0.01 <= e['t'] < w['b'] for w in V8_CHANGED) and e['cls'] in ('astra', 'silent-text', 'el-paper'):
            e['cls'] = 'v8-part2'
    # an event that sits on B-roll (a graphic laid over footage, or a spotting time inside a footage shot) is cut back to the part
    # of it that is clear of the footage, or dropped (B-roll gets no Astra sound)
    for e in ev:
        if e['cls'] != 'astra': continue
        a, b = e['t'], e['t'] + e['d']
        for x in ev:
            if x['section'] == e['section'] and x['cls'] == 'broll':
                xa, xb = x['t'], x['t'] + x['d']
                if xa <= a < xb: a = xb
                if xa < b <= xb: b = xa
        if b - a < 0.25: e['cls'] = 'broll-overlay'
        elif a != e['t'] or b != e['t'] + e['d']:
            e['note'] += '; trimmed clear of the footage'; e['d'] = round(b - a, 3); e['t'] = round(a, 3)
    return ev

def segments(ev):
    """Merge the Astra events of each section into segments: [t - PRE, t + d + POST], merged across gaps < MERGE_GAP unless B-roll
    (or an off-limits window) lies between; never reaching into B-roll or an excluded window."""
    out = []
    for sec in SECS:
        E = sorted([e for e in ev if e['section'] == sec], key=lambda e: e['t'])
        walls = [(e['t'], e['t'] + e['d']) for e in E if e['cls'] in ('broll', 'broll-overlay')] + [(a, b) for a, b, _ in EXCLUDE.get(sec, [])] + \
                [(w['a'], w['b']) for w in V8_CHANGED if w['section'] == sec]
        A = [e for e in E if e['cls'] == 'astra']
        cur = None
        for e in A:
            a, b = e['t'] - PRE, e['t'] + e['d'] + POST
            for wa, wb in walls:            # trim the handles back from B-roll / excluded windows
                if wb <= e['t'] + 0.05 and wb > a: a = wb
                if wa >= e['t'] + e['d'] - 0.05 and wa < b: b = wa
            for ea, eb, _ in EXCLUDE.get(sec, []):   # an existing Astra window is a hard stop (nothing runs into it)
                if a < ea < b: b = ea
            a = max(a, 0.0, cur['b'] if cur else 0.0); b = min(b, SECS[sec]['dur'])
            if cur and a - cur['b'] < MERGE_GAP and not any(wa < a and wb > cur['b'] or (cur['b'] <= wa < a) for wa, wb in walls):
                cur['b'] = max(cur['b'], b); cur['ev'].append(e)
            else:
                cur = dict(section=sec, a=a, b=b, ev=[e]); out.append(cur)
    for s in out:                            # paper/EL events that fall inside a segment are listed so Astra leaves them silent
        s['a'] = round(round(s['a'] * FPS) / FPS, 4); s['b'] = round(round(s['b'] * FPS) / FPS, 4)
        s['el'] = [e for e in ev if e['section'] == s['section'] and e['cls'] in ('el-paper', 'silent-text') and s['a'] <= e['t'] < s['b']]
        c = {}
        for e in s['ev']:
            if e['world']: c[e['world']] = c.get(e['world'], 0) + 1
        s['world'] = max(c, key=lambda k: (c[k], k == 'charts')) if c else 'charts'
    return out

def plan():
    ev = load_events(); S = segments(ev)
    # reels: one sound world each, film order, cut into reels of <= REEL_MAX_S
    reels, rows = [], []
    for w in WORLDS:
        ss = [s for s in S if s['world'] == w]
        if not ss: continue
        cur, n = None, 0
        for s in ss:
            L = LEAD + (s['b'] - s['a']) + TAIL
            if cur is None or cur['len'] + L > REEL_MAX_S:
                n += 1; cur = dict(reel=f'{w}{n}', world=w, len=0.0, segs=[]); reels.append(cur)
            s['reel'] = cur['reel']; s['pop'] = cur['len']; cur['len'] += L; cur['segs'].append(s)
    for r in reels: r['batch'] = 'PART1'
    # PART 2 (sent separately, from the v8 section renders): one reel, one segment per changed shot, events in their new timing
    cur = dict(reel='v8changes', world='mixed', len=0.0, segs=[], batch='PART2'); reels.append(cur)
    for w in V8_CHANGED:
        evs = [dict(section=w['section'], t=round(w['a'] + x[0], 3), d=x[1], event=x[2] + ' [timed on the v8 render]', light_sid='-', under_speech='y',
                    note='v8', cls='silent-text' if len(x) > 3 else 'astra', world=w['world']) for x in w['events']]
        sg = dict(section=w['section'], a=w['a'], b=w['b'], ev=[e for e in evs if e['cls'] == 'astra'], el=[e for e in evs if e['cls'] != 'astra'],
                  world=w['world'], label=w['label'], render=w['render'], reel=cur['reel'], pop=cur['len'])
        cur['len'] += LEAD + (w['b'] - w['a']) + TAIL; cur['segs'].append(sg); S.append(sg)
    # B-ROLL AMBIENCE (batch BROLL) and the payoff BURSTS (batch BURSTS): reels in film order
    def add(segs, base, batch, cap=REEL_MAX_S):
        cur, n = None, 0
        for sg in segs:
            L = LEAD + (sg['b'] - sg['a']) + TAIL
            if cur is None or cur['len'] + L > cap:
                n += 1; cur = dict(reel=f'{base}{n}', world=base, len=0.0, segs=[], batch=batch); reels.append(cur)
            sg['reel'] = cur['reel']; sg['pop'] = cur['len']; cur['len'] += L; cur['segs'].append(sg); S.append(sg)
    add(broll_segments(ev), 'broll', 'BROLL')
    bs = []
    for bu in BURSTS:
        n = len(bu['ticks'])
        gains = [round(0.22 + 0.5 * (i / max(1, n - 1)) ** 1.5, 3) for i in range(n)]
        if bu['gain'] == 'falling': gains = gains[::-1]
        evs = [dict(section=bu['section'], t=t, d=0.1, event=f"tick {i + 1} of {n}: change of picture; gain {g} (linear, on the reference tick's level)",
                    light_sid='burst_tick_v1', under_speech='y', note='burst', cls='astra', world='bursts') for i, (t, g) in enumerate(zip(bu['ticks'], gains))]
        evs += [dict(section=bu['section'], t=t, d=0.0, event=x, light_sid='-', under_speech='y', note='burst', cls='silent-text', world='bursts') for t, x in bu.get('silent', [])]
        bs.append(dict(section=bu['section'], a=bu['a'], b=bu['b'], ev=[e for e in evs if e['cls'] == 'astra'], el=[e for e in evs if e['cls'] != 'astra'], world='bursts', label=bu['label']))
    add(bs, 'bursts', 'BURSTS')
    if Z11_READY:
        zs = []
        for z in Z11:
            if z['kind'] == 'recut':     # the events as sent in zips 1-10 (frozen: the spotting has since moved to the v8 P7 clock)
                W = {'astra': 'astra', 'elevenlabs paper (leave silent)': 'el-paper', 'text lands (leave silent)': 'silent-text'}
                evs = [dict(section=c['section'], t=float(c['section_s']), d=float(c['duration_s']), event=c['event'] + ' [re-timed in v8: sync to this picture]',
                            light_sid=c['light_pass_sound'], under_speech=c['under_speech'], note='recut', cls=W.get(c['who'].replace(' (time to confirm on v8)', ''), 'astra'),
                            world=z['world']) for c in csv.DictReader(open(FROZEN / 'cues.csv'))
                       if c['section'] == z['section'] and c['segment'].startswith('R0') and z['a'] - 1e-3 <= float(c['section_s']) < z['b']
                       and c['segment'] in {r['segment'] for r in csv.DictReader(open(FROZEN / 'segments.csv')) if r['batch'] == 'PART1'}]
            else:
                evs = [dict(section=z['section'], t=round(z['a'] + x[0], 3), d=x[1], event=x[2], light_sid='-', under_speech='y', note='z11',
                            cls='silent-text' if len(x) > 3 else 'astra', world=z['world']) for x in z['events']]
            zf = sorted((SPAN_DIR / 'z11').glob(f"{z['section']}_*.mp4"), key=lambda f: int(f.stem.rsplit('_', 1)[1]))
            zf = [f for f in zf if int(f.stem.rsplit('_', 1)[1]) / FPS <= z['a'] + pic_shift(z['section'], z['a']) + 1e-3]
            zs.append(dict(render=zf[-1].relative_to(ROOT).as_posix() if zf else None, section=z['section'], a=round(z['a'], 4), b=round(z['b'], 4), ev=[e for e in evs if e['cls'] == 'astra'],
                           el=[e for e in evs if e['cls'] != 'astra'], world=z['world'], label=z['label'], kind=z['kind'], recut_of=z.get('recut_of', '')))
        add(zs, 'z11_', 'Z11')
    def extra(bname, base, specs, sdir):
        zs = []
        for z in specs:
            zf = sorted((SPAN_DIR / sdir).glob(f"{z['section']}_*.mp4"), key=lambda f: int(f.stem.rsplit('_', 1)[1]))
            zf = [f for f in zf if int(f.stem.rsplit('_', 1)[1]) / FPS <= z['a'] + pic_shift(z['section'], z['a']) + 1e-3]
            evs = [dict(section=z['section'], t=round(z['a'] + x[0], 3), d=x[1], event=x[2], light_sid='-', under_speech='y', note=bname.lower(),
                        cls='silent-text' if len(x) > 3 else 'astra', world=z['world']) for x in z['events']]
            fa_, fb_ = round(z['a'] * FPS) / FPS, round(z['b'] * FPS) / FPS          # whole frames
            zs.append(dict(render=zf[-1].relative_to(ROOT).as_posix() if zf else None, section=z['section'], a=round(fa_, 4), b=round(fb_, 4),
                           ev=[e for e in evs if e['cls'] == 'astra'], el=[e for e in evs if e['cls'] != 'astra'], world=z['world'], label=z['label'], kind=z['kind']))
        add(zs, base, bname)
    for x in EXTRA[:3]: extra(*x)                 # Z12, Z13, Z12B: added to the earlier passes
    if ROOM_READY: add(room_segments(), 'room', 'ROOM', ROOM_REEL_S)
    for x in EXTRA[3:]: extra(*x)                 # Z19 (after the room reels, so their ids stay as sent): supersedes, like Z11
    for sg in S:                              # picture: a span render of the current code when one covers the segment
        sp = span_for(sg['section'], sg['a'], sg['b'])
        if sp and 'render' not in sg or (sp and sg.get('render', '').startswith('renders/')): sg['render'] = sp[1].relative_to(ROOT).as_posix()
    # number reels R01.. and segments <reel>-<k>; parts of <= PART_MAX_S for the returned audio
    for i, r in enumerate(reels, 1):
        r['id'] = f'R{i:02d}_{r["reel"]}'
        part, pstart = 1, 0.0
        for k, s in enumerate(r['segs'], 1):
            s['id'] = f'R{i:02d}-{k:02d}'; L = LEAD + (s['b'] - s['a']) + TAIL
            cap = ROOM_PART_S if r['batch'] == 'ROOM' else PART_MAX_S
            if s['pop'] + L - pstart > cap and s['pop'] > pstart: part += 1; pstart = s['pop']
            s['part'] = part; s['part_start'] = pstart
        r['parts'] = part
    with open(OUT / 'segments.csv', 'w', newline='') as fh:
        wr = csv.writer(fh)
        wr.writerow(['segment', 'batch', 'picture', 'reel', 'reel_file', 'part', 'part_file', 'part_start_reel_s', 'world', 'section', 'section_in_s', 'section_out_s',
                     'film_in_s', 'film_out_s', 'length_s', 'length_frames', 'pop_at_reel_s', 'start_reel_s', 'end_reel_s', 'n_events', 'n_silent_events'])
        for r in reels:
            for s in r['segs']:
                f0 = SECS[s['section']]['start']
                wr.writerow([s['id'], r['batch'], s.get('render', FILM.relative_to(ROOT).as_posix()), r['id'], r['id'] + '.mp4', s['part'], f"{r['id']}_part{s['part']}.wav", round(s['part_start'], 4), s['world'], s['section'],
                             round(s['a'], 4), round(s['b'], 4), round(f0 + s['a'], 4), round(f0 + s['b'], 4), round(s['b'] - s['a'], 4),
                             int(round((s['b'] - s['a']) * FPS)), round(s['pop'], 4), round(s['pop'] + LEAD, 4), round(s['pop'] + LEAD + s['b'] - s['a'], 4),
                             len(s['ev']), len(s['el'])])
    with open(OUT / 'cues.csv', 'w', newline='') as fh:
        wr = csv.writer(fh)
        wr.writerow(['segment', 'reel', 'section', 'section_s', 'segment_s', 'segment_frame', 'reel_s', 'duration_s', 'event', 'who', 'light_pass_sound', 'under_speech'])
        for r in reels:
            for s in r['segs']:
                for e in sorted(s['ev'] + s['el'], key=lambda e: e['t']):
                    ss = max(0.0, e['t'] - s['a'])
                    wr.writerow([s['id'], r['id'], s['section'], e['t'], round(ss, 3), int(round(ss * FPS)), round(s['pop'] + LEAD + ss, 3), e['d'], e['event'],
                                 {'astra': 'astra', 'el-paper': 'elevenlabs paper (leave silent)', 'silent-text': 'text lands (leave silent)'}[e['cls']]
                                 + (' (time to confirm on v8)' if r['batch'] == 'PART2' and r['id'].endswith('v8changes') and False else ''),
                                 e['light_sid'], e['under_speech']])
    with open(OUT / 'events_all.csv', 'w', newline='') as fh:
        wr = csv.writer(fh); wr.writerow(['section', 'section_s', 'duration_s', 'event', 'class', 'world', 'light_pass_sound', 'note'])
        for e in ev: wr.writerow([e['section'], e['t'], e['d'], e['event'], e['cls'], e['world'], e['light_sid'], e['note']])
    json.dump([dict(id=r['id'], batch=r['batch'], world=r['world'], length_s=round(r['len'], 3), parts=r['parts'], segments=[s['id'] for s in r['segs']]) for r in reels],
              open(OUT / 'reels.json', 'w'), indent=1)
    if FROZEN.exists():                       # keep zips 1-10 exactly as sent; only the new batches are planned
        fz = list(csv.DictReader(open(FROZEN / 'segments.csv'))); keep = {r['batch'] for r in fz}
        for name in ('segments.csv', 'cues.csv'):
            hdr = next(csv.reader(open(FROZEN / name)))
            new_rows = [r for r in csv.DictReader(open(OUT / name)) if (r.get('batch') or next((x['batch'] for x in csv.DictReader(open(OUT / 'segments.csv')) if x['segment'] == r['segment']), '')) not in keep] if name == 'segments.csv' else None
            if name == 'cues.csv':
                newseg = {r['segment'] for r in csv.DictReader(open(OUT / 'segments.csv')) if r['batch'] not in keep}
                new_rows = [r for r in csv.DictReader(open(OUT / name)) if r['segment'] in newseg]
            old_rows = list(csv.DictReader(open(FROZEN / name)))
            with open(OUT / name, 'w', newline='') as fh:
                w = csv.DictWriter(fh, fieldnames=hdr); w.writeheader(); w.writerows(old_rows); w.writerows(new_rows)
        fr = json.load(open(FROZEN / 'reels.json')); nr = [r for r in json.load(open(OUT / 'reels.json')) if r['batch'] not in keep]
        json.dump(fr + nr, open(OUT / 'reels.json', 'w'), indent=1)
        reels = [r for r in reels if r['batch'] not in keep]; S = [s for s in S if s.get('reel') in {r['reel'] for r in reels}]
        print('zips 1-10 frozen from', FROZEN.name, '+', len(nr), 'new reels')
    for b in ('PART1', 'PART2', 'BROLL', 'BURSTS', 'Z11', 'Z12', 'Z13', 'Z12B', 'ROOM', 'Z19'):
        R = [r for r in reels if r['batch'] == b]; SS = [s for r in R for s in r['segs']]
        print(b, len(R), 'reels,', len(SS), 'segments,', round(sum(s['b'] - s['a'] for s in SS), 1), 's of picture,', round(sum(r['len'] for r in R), 1), 's of reel')
    for r in reels: print(r['id'], r['batch'], len(r['segs']), 'segments', round(r['len'], 1), 's', r['parts'], 'parts')
    print(len(S), 'segments;', sum(e['cls'] == 'astra' for e in ev), 'astra events;',
          sum(e['cls'] == 'el-paper' for e in ev), 'paper events kept by ElevenLabs')
    return reels

# ---------------------------------------------------------------- narration words (segment-local), from the section renders' audio
def words():
    from faster_whisper import WhisperModel
    import numpy as np
    m = WhisperModel('base.en', device='cpu', compute_type='int8')
    segs = list(csv.DictReader(open(OUT / 'segments.csv')))
    out, check = {}, {}
    for sec in sorted({s['section'] for s in segs}, key=lambda k: SECS[k]['start']):
        f = SECS[sec]['file']
        pcm = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(f), '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(pcm, np.float32)
        cache = SCR / f'words_{sec}.json'           # whisper is slow on the CPU: keep each section's words
        if cache.exists(): Wd = json.load(open(cache))
        else:
            res, _ = m.transcribe(x, word_timestamps=True, beam_size=5, vad_filter=False, language='en')
            Wd = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for r in res for w in r.words]; json.dump(Wd, open(cache, 'w'))
        # gap check: the level between words (gaps over 0.8 s) must be near silence if the track is narration only
        gaps, prev = [], 0.0
        for _, a, b in Wd:
            if a - prev > 0.8: gaps.append((prev + 0.2, a - 0.2))
            prev = b
        lv = [20 * np.log10(np.sqrt(np.mean(x[int(a * 16000):int(b * 16000)] ** 2)) + 1e-9) for a, b in gaps if b > a]
        check[sec] = dict(gaps=len(lv), median_gap_dbfs=round(float(np.median(lv)), 1) if lv else None, loudest_gap_dbfs=round(float(max(lv)), 1) if lv else None)
        print(sec, len(Wd), 'words', check[sec], flush=True)
        for s in segs:
            if s['section'] != sec: continue
            a, b = float(s['section_in_s']), float(s['section_out_s'])
            out[s['segment']] = [[w, round(max(0.0, t0 - a), 2), round(min(b, t1) - a, 2)] for w, t0, t1 in Wd if t1 > a and t0 < b]
    json.dump(dict(words=out, narration_only_check=check), open(OUT / 'narration_words.json', 'w'), indent=0)

# ---------------------------------------------------------------- reels
def run(cmd): subprocess.run(cmd, check=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'

def tc(t):
    f = int(round(t * FPS)); return f'{f // (3600 * FPS):02d}\\:{f // (60 * FPS) % 60:02d}\\:{f // FPS % 60:02d}\\:{f % FPS:02d}'

SPAN_DIR = OUT / 'spans'   # <SECTION>_<first frame>.mp4: spans rendered from the current code (Remotion, 960x540, muted)
def span_for(sec, a, b):
    best = None
    for f in sorted(SPAN_DIR.glob(f'{sec}_*.mp4')):
        try: f0 = int(f.stem.rsplit('_', 1)[1])
        except ValueError: continue
        n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', str(f)],
                               capture_output=True, text=True).stdout.strip().strip(',') or 0)
        if f0 / FPS <= a + 1e-3 and (f0 + n) / FPS >= b - 1e-3: best = (f0 / FPS, f)
    return best

PICTURE = {}   # section -> a different picture file (a section render, section-local time), from --picture SECTION=path

def build_segment(s):
    sec = s['section']; a, b = float(s['section_in_s']), float(s['section_out_s']); D = b - a; N = int(s['length_frames'])
    small = s.get('batch') == 'ROOM'; W, H = (480, 270) if small else (960, 540); fs = (lambda n: max(10, n // 2)) if small else (lambda n: n)
    fa = float(s['film_in_s']); pic = PICTURE.get(sec); sp = span_for(sec, a, b)
    if re.match(r'review/astra/v8_graphics/spans/(z1\d|room)/', s.get('picture', '')):
        zf = ROOT / s['picture']; sp = (int(zf.stem.rsplit('_', 1)[1]) / FPS - pic_shift(sec, a), zf)   # z11 spans are v8 renders
    if sp: pic = None
    out = SCR / f"{s['segment']}_p1_{sec}_{int(round(a * FPS))}_{N}{'_' + Path(pic).stem if pic else ''}{'_span3' if sp else '_h'}.mov"
    if out.exists() and out.stat().st_size > 0: return out
    dt = lambda x, y, size, text: (f"drawtext=fontfile={FONT}:fontsize={size}:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=4:"
                                   f"x={x}:y={y}:text='{text}'")
    # picture: the film v7 720p with its audio stripped (-an), accurate seek to the segment's first frame, N frames, scaled; or, for a
    # section given with --picture, that render at the section-local time (PART 2: the v8 section renders).
    # burnt in: segment id and section (top left), segment frame / seconds and film (or section) timecode (bottom left)
    src, seek, clock = (ROOT / pic, a, f"{sec} %{{pts\\:hms\\:{a:.4f}}}") if pic else (FILM, fa, f"film %{{pts\\:hms\\:{fa:.4f}}}")
    if sp: src, seek, clock = sp[1], a - sp[0], f"{sec} v8 %{{pts\\:hms\\:{a:.4f}}}"
    seek = max(0.0, (round(seek * FPS) - 0.5) / FPS)     # half a frame early: the accurate seek then starts exactly on the wanted frame
    burn = ','.join([dt(8, 8, fs(20), f"{s['segment']}  {sec}  {a:.2f}-{b:.2f}s"),
                     dt(8, 'h-' + str(fs(20) + 12), fs(20), f"seg f%{{eif\\:n\\:d\\:3}}  %{{pts\\:flt}}s   {clock}")])
    fv = (f"color=black:s={W}x{H}:r={FPS}:d={LEAD}[lead];[lead]drawbox=x=0:y=0:w={W}:h={H}:color=white:t=fill:enable='eq(n,0)',"
          + dt('(w-tw)/2', '(h-th)/2', fs(30), f"{s['segment']}  2-pop") + ":enable='gte(n,1)'[pop];"
          f"[0:v]trim=end_frame={N},setpts=N/({FPS}*TB),scale={W}:{H}:flags=bicubic,fps={FPS},{burn}[seg];"
          f"color=black:s={W}x{H}:r={FPS}:d={TAIL}[tail];[pop][seg][tail]concat=n=3:v=1:a=0,format=yuv420p[v]")
    g = 10 ** (VO_GAIN_DB / 20)
    # audio: the 2-pop beep, then the narration ONLY (the section render's own track, which is narration alone), low; then silence.
    # Never the assembled film's audio (music, ElevenLabs Foley, light SFX).
    narr = ROOT / pic if pic else SECS[sec]['file']
    fa_ = (f"sine=f=1000:d={1/FPS:.5f}:sample_rate=48000,volume=4,aformat=channel_layouts=stereo,apad=whole_dur={LEAD}[beep];"
           f"[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g:.4f},apad=whole_dur={D},atrim=0:{D}[ref];"
           f"anullsrc=r=48000:cl=stereo,atrim=0:{TAIL}[at];[beep][ref][at]concat=n=3:v=0:a=1[a]")
    run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{seek:.5f}', '-an', '-i', str(src), '-vn', '-i', str(narr),
         '-filter_complex', fv + ';' + fa_, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22' if small else '14',
         '-c:a', 'pcm_s16le', str(out)])
    return out

def build(batch='PART1', only=None):
    """build PART1 (from the film v7 720p) or PART2 (the v8-changed shots: every section in it must be given with --picture)."""
    segs = list(csv.DictReader(open(OUT / 'segments.csv')))
    for r in json.load(open(OUT / 'reels.json')):
        if r['batch'] != batch or (only and not r['id'].startswith(only)): continue
        mine = [s for s in segs if s['reel'] == r['id']]
        if batch == 'PART2':
            need = sorted({s['section'] for s in mine if not span_for(s['section'], float(s['section_in_s']), float(s['section_out_s']))} - set(PICTURE))
            if need: raise SystemExit(f"PART 2 is cut from the v8 section renders only: give --picture for {', '.join(need)} "
                                      f"(e.g. {' '.join(f'--picture {s}=' + next(x['picture'] for x in mine if x['section'] == s) for s in need)})")
            for sec in {s['section'] for s in mine} & set(PICTURE):
                if not (ROOT / PICTURE[sec]).exists(): raise SystemExit(f'missing render {PICTURE[sec]}')
        files = [build_segment(s) for s in mine]
        lst = SCR / f"{r['id']}.txt"; lst.write_text(''.join(f"file '{f}'\n" for f in files))
        tmp = SCR / f"{r['id']}.tmp.mp4"
        for attempt in range(3):            # write, verify the length, then move into place (a truncated file was seen once)
            run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c:v', 'libx264', '-preset', 'slow', '-crf', '30' if batch == 'ROOM' else '31' if batch in ('BROLL', 'Z11', 'Z13', 'Z19') else '27',
                 '-tune', 'animation', '-g', '48', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-movflags', '+faststart', str(tmp)])
            d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(tmp)], capture_output=True, text=True).stdout.strip()
            if d and abs(float(d) - r['length_s']) < 0.1: break
            print('reel check failed, retrying', r['id'], d, flush=True)
        else: raise SystemExit(f"{r['id']}: could not write a valid reel")
        __import__('shutil').move(str(tmp), str(OUT / f"{r['id']}.mp4"))
        if batch == 'ROOM':                     # the disk is tight: the long room segments are not kept
            for f in files: f.unlink(missing_ok=True)
        print(OUT / f"{r['id']}.mp4", round((OUT / f"{r['id']}.mp4").stat().st_size / 1e6, 2), 'MB', flush=True)

# passes: one Astra session each, grouped by sound world and kept to about 400 s of reel (a session's worth of work and video context)
PASSES = [['cubes', 'machines'], ['minds', 'maps'], ['charts1'], ['charts2'], ['charts3']]

def zips(batch='PART1'):
    """Self-contained zips, one per pass: RUN_THIS_PART.txt, the MASTER PROMPT, all CSVs and the word timings, and that pass's reels.
    PART1 -> v8_graphics_part1..5.zip (now); PART2 -> v8_graphics_part6.zip (later, from the v8 section renders)."""
    reels = json.load(open(OUT / 'reels.json'))
    common = [OUT / n for n in ('MASTER_PROMPT.txt', 'segments.csv', 'cues.csv', 'narration_words.json', 'reels.json')]
    p1 = [r for r in reels if r['batch'] == 'PART1']
    groups = [[r for r in p1 if any(re.fullmatch(k + r'\d*', r['id'].split('_', 1)[1]) for k in keys)] for keys in PASSES]
    groups = [g for g in groups if g]
    left = [r for r in p1 if not any(r in g for g in groups)]
    if left: groups.append(left)
    br = [[r] for r in reels if r['batch'] == 'BROLL']
    n2 = len(groups) + 1; n7 = n2 + 1; nb = n7 + len(br)
    if batch == 'PART1':
        todo = list(enumerate(groups, 1))
        for z in ROOT.glob('review/astra/v8_graphics_part[1-5].zip'): z.unlink()
    elif batch == 'PART2': todo = [(n2, [r for r in reels if r['batch'] == 'PART2'])]
    elif batch == 'BROLL': todo = [(n7 + i, g) for i, g in enumerate(br)]
    elif batch == 'BURSTS': todo = [(nb, [r for r in reels if r['batch'] == 'BURSTS'])]
    elif batch == 'ROOM':
        rr_ = [r for r in reels if r['batch'] == 'ROOM']; cb = [r for r in reels if r['batch'] == 'Z12B']
        todo = [(nb + 4 + i, (cb if i == 0 else []) + [r]) for i, r in enumerate(rr_)]
    else: todo = [(nb + {'Z11': 1, 'Z12': 2, 'Z13': 3, 'Z19': 9}[batch], [r for r in reels if r['batch'] == batch])]
    n_all = max(nb + 1, todo[-1][0])
    for i, g in todo:
        zp = ROOT / f'review/astra/v8_graphics_part{i}.zip'; top = f'v8_graphics_part{i}'
        parts = [f"{r['id']}_part{p}.wav" for r in g for p in range(1, r['parts'] + 1)]
        (SCR / 'RUN_THIS_PART.txt').write_text(
            f"Zip {i} of {n_all} of the v8 Astra Foley ({dict(PART1='PART 1: motion graphics', PART2='PART 2: the motion graphics that changed in v8, rendered from the current code', BROLL='B-ROLL AMBIENCE: quiet documentary sound under the real footage', BURSTS='BURSTS: the payoff burst ticks; the reference tick burst_tick_v1.mp3 is in this folder', Z11='ZIP 11: the fusion footage as a Foley feature, and the shots that changed after zips 1-10', Z12='ZIP 12: CHAPTER IDENTITY, one sound for every Part card', Z13='ZIP 13: GRAPHICS OVER FOOTAGE, and the rush-hour footage no pass covered', ROOM='ROOM TONE: a faint, continuous floor under the code-built scenes (return 16-bit WAVs)', Z19='ZIP 19: SECTION-A 95.0-108.96 rebuilt (the A13 chart re-cut and the campus clip)')[batch]}).\n"
            f"Follow MASTER_PROMPT.txt in this folder for these reels ONLY: {', '.join(r['id'] for r in g)} "
            f"({sum(r['length_s'] for r in g):.1f} s of reel, {sum(len(r['segments']) for r in g)} segments).\n"
            f"The CSVs and the prompt cover every reel of the film; ignore the rows and sections for reels that are not in this zip.\n"
            f"Return exactly these files (48 kHz stereo WAV, {'16-bit, ' if batch == 'ROOM' else ''}each under 30 MB): {', '.join(parts)}\n"
            f"The reels' audio is the narration only (low) plus the 2-pop beeps: no music and no sound effects are in it. Never return the narration or beeps.\n")
        if any(r['batch'] == 'Z12B' for r in g):
            with open(SCR / 'RUN_THIS_PART.txt', 'a') as fh:
                fh.write("Also in this zip: the Part One card (reel " + next(r['id'] for r in g if r['batch'] == 'Z12B') + "), with the same CHAPTER IDENTITY as reel R14. "
                         "R14_reference_card_P2A.wav is the P2A card as you voiced it in R14: match its character so all seven cards sound the same.\n")
        with zipfile.ZipFile(zp, 'w', zipfile.ZIP_STORED) as z:
            z.write(SCR / 'RUN_THIS_PART.txt', f'{top}/RUN_THIS_PART.txt')
            for f in common: z.write(f, f'{top}/{f.name}')
            for r in g: z.write(OUT / f"{r['id']}.mp4", f"{top}/{r['id']}.mp4")
            if batch == 'BURSTS': z.write(ROOT / 'sfx/burst_tick_v1.mp3', f'{top}/burst_tick_v1.mp3')
            if any(r['batch'] == 'Z12B' for r in g): z.write(OUT / 'R14_reference_card_P2A.wav', f'{top}/R14_reference_card_P2A.wav')
        if zp.stat().st_size > 25e6: print('WARNING: over 25 MB:', zp.name)
        print(zp.name, round(zp.stat().st_size / 1e6, 2), 'MB', [r['id'] for r in g], round(sum(r['length_s'] for r in g), 1), 's', len(parts), 'audio files')

if __name__ == '__main__':
    a = sys.argv[1:]
    while '--picture' in a:                    # --picture SECTION=path (repeatable): cut that section from this render instead
        i = a.index('--picture'); k, v = a[i + 1].split('=', 1); PICTURE[k] = v; del a[i:i + 2]
    B = {'part1': 'PART1', 'part2': 'PART2', 'broll': 'BROLL', 'bursts': 'BURSTS', 'z11': 'Z11', 'z12': 'Z12', 'z13': 'Z13', 'room': 'ROOM', 'z12b': 'Z12B', 'z19': 'Z19'}
    cmd = a[0]; batch = next((B[x] for x in a[1:] if x in B), 'PART1'); rest = [x for x in a[1:] if x not in B]
    if cmd == 'plan': plan()
    elif cmd == 'words': words()
    elif cmd == 'build': build(batch, rest[0] if rest else None)
    elif cmd == 'zip': zips(batch)
