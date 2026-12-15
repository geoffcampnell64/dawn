"""Astra 6.3 Foley pass for every motion graphic in film v8 (Geoff, 15 Dec): plan, reels and zips.
Adapted from tools/edit/astra_reels.py (same 2-pop layout), but cut from the film v7 720p picture with its audio STRIPPED; the
reference audio is the narration alone, taken from each section render listed in the manifest (SECTION-A..P7 renders carry the
narration only: no music, no ElevenLabs Foley), mixed in low (-10 dB), plus the 2-pop beeps. Nothing from the assembled film's
audio (music, Foley or light-SFX stems) goes into a reel.

  python3 -I tools/edit/astra_graphics_reels.py plan    -> review/astra/v8_graphics/{events,segments,cues}.csv (+ reels table)
  python3 -I tools/edit/astra_graphics_reels.py words   -> review/astra/v8_graphics/narration_words.json (faster-whisper on the
                                                           section renders' narration, segment-local word times) + gap check
  python3 -I tools/edit/astra_graphics_reels.py build [reel]  -> review/astra/v8_graphics/<reel>.mp4
  python3 -I tools/edit/astra_graphics_reels.py zip     -> review/astra/v8_graphics_part<N>.zip

Event list: sfx/light/spotting_P1P2.csv + spotting_P3P7.csv rows whose note says render (the spotting was built from the
Remotion/Blender code timing and frame checks). Excluded: B-roll rows, graphics laid over moving B-roll, paper/handling events
(kept by ElevenLabs: paper slides, highlighter, stamps, pens, typing), the existing Astra windows, OPENING and COIN-END.
Segment layout in a reel (as astra_reels.py): 2.0 s black with a 1-frame white flash + 1-frame 1 kHz beep at 0.0 s (the 2-pop,
exactly 2.0 s before the segment's first frame), the segment, then 1.0 s black. Burnt in: segment id, film timecode, segment time.
"""
import csv, json, re, subprocess, sys, zipfile
from pathlib import Path
ROOT = Path('/home/user/Dawn'); OUT = ROOT / 'review/astra/v8_graphics'; OUT.mkdir(parents=True, exist_ok=True)
SCR = Path('/tmp/claude-0/s/986688174226/scratchpad/v8g'); SCR.mkdir(parents=True, exist_ok=True)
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
    'SECTION-A': [(124.5, 1e9, 'Astra crescendo')], 'SECTION-C': [(6.5, 11.25, 'Astra actuator'), (102.3, 1e9, 'Astra coin')],
    'P2B': [(304.67, 1e9, 'Astra coin')], 'P3B': [(276.2, 1e9, 'Astra coin')], 'P4': [(76.5, 86.6, 'Astra solar panel')],
    'P7': [(238.6, 1e9, 'Astra coin')], 'OPENING': [(0, 1e9, 'designed')], 'COIN-END': [(0, 1e9, 'designed')]}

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
        walls = [(e['t'], e['t'] + e['d']) for e in E if e['cls'] in ('broll', 'broll-overlay')] + [(a, b) for a, b, _ in EXCLUDE.get(sec, [])]
        A = [e for e in E if e['cls'] == 'astra']
        cur = None
        for e in A:
            a, b = e['t'] - PRE, e['t'] + e['d'] + POST
            for wa, wb in walls:            # trim the handles back from B-roll / excluded windows
                if wb <= e['t'] + 0.05 and wb > a: a = wb
                if wa >= e['t'] + e['d'] - 0.05 and wa < b: b = wa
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
    # number reels R01.. and segments <reel>-<k>; parts of <= PART_MAX_S for the returned audio
    for i, r in enumerate(reels, 1):
        r['id'] = f'R{i:02d}_{r["reel"]}'
        part, pstart = 1, 0.0
        for k, s in enumerate(r['segs'], 1):
            s['id'] = f'R{i:02d}-{k:02d}'; L = LEAD + (s['b'] - s['a']) + TAIL
            if s['pop'] + L - pstart > PART_MAX_S and s['pop'] > pstart: part += 1; pstart = s['pop']
            s['part'] = part; s['part_start'] = pstart
        r['parts'] = part
    with open(OUT / 'segments.csv', 'w', newline='') as fh:
        wr = csv.writer(fh)
        wr.writerow(['segment', 'reel', 'reel_file', 'part', 'part_file', 'part_start_reel_s', 'world', 'section', 'section_in_s', 'section_out_s',
                     'film_in_s', 'film_out_s', 'length_s', 'length_frames', 'pop_at_reel_s', 'start_reel_s', 'end_reel_s', 'n_events', 'n_paper_events_silent'])
        for r in reels:
            for s in r['segs']:
                f0 = SECS[s['section']]['start']
                wr.writerow([s['id'], r['id'], r['id'] + '.mp4', s['part'], f"{r['id']}_part{s['part']}.wav", round(s['part_start'], 4), s['world'], s['section'],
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
                                 {'astra': 'astra', 'el-paper': 'elevenlabs paper (leave silent)', 'silent-text': 'text lands (leave silent)'}[e['cls']],
                                 e['light_sid'], e['under_speech']])
    with open(OUT / 'events_all.csv', 'w', newline='') as fh:
        wr = csv.writer(fh); wr.writerow(['section', 'section_s', 'duration_s', 'event', 'class', 'world', 'light_pass_sound', 'note'])
        for e in ev: wr.writerow([e['section'], e['t'], e['d'], e['event'], e['cls'], e['world'], e['light_sid'], e['note']])
    json.dump([dict(id=r['id'], world=r['world'], length_s=round(r['len'], 3), parts=r['parts'], segments=[s['id'] for s in r['segs']]) for r in reels],
              open(OUT / 'reels.json', 'w'), indent=1)
    tot = sum(r['len'] for r in reels); pic = sum(s['b'] - s['a'] for s in S)
    for r in reels: print(r['id'], len(r['segs']), 'segments', round(r['len'], 1), 's', r['parts'], 'parts')
    print(len(S), 'segments;', round(pic, 1), 's of picture;', round(tot, 1), 's of reel;', sum(e['cls'] == 'astra' for e in ev), 'astra events;',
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

def build_segment(s):
    sec = s['section']; a, b = float(s['section_in_s']), float(s['section_out_s']); D = b - a; N = int(s['length_frames'])
    fa = float(s['film_in_s']); out = SCR / f"{s['segment']}_{s['section']}_{int(round(a * FPS))}_{N}.mov"
    if out.exists() and out.stat().st_size > 0: return out
    dt = lambda x, y, size, text: (f"drawtext=fontfile={FONT}:fontsize={size}:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=4:"
                                   f"x={x}:y={y}:text='{text}'")
    # picture: the film v7 720p with its audio stripped (-an), accurate seek to the segment's first frame, N frames, scaled;
    # burnt in: segment id and section (top left), segment frame / seconds and film timecode (bottom left)
    burn = ','.join([dt(8, 8, 20, f"{s['segment']}  {sec}  {a:.2f}-{b:.2f}s"),
                     dt(8, 'h-32', 20, f"seg f%{{eif\\:n\\:d\\:3}}  %{{pts\\:flt}}s   film %{{pts\\:hms\\:{fa:.4f}}}")])
    fv = (f"color=black:s={W}x{H}:r={FPS}:d={LEAD}[lead];[lead]drawbox=x=0:y=0:w={W}:h={H}:color=white:t=fill:enable='lt(t,{1/FPS:.5f})',"
          + dt('(w-tw)/2', '(h-th)/2', 30, f"{s['segment']}  2-pop") + f":enable='gte(t,{1/FPS:.5f})'[pop];"
          f"[0:v]trim=end_frame={N},setpts=PTS-STARTPTS,scale={W}:{H}:flags=bicubic,fps={FPS},{burn}[seg];"
          f"color=black:s={W}x{H}:r={FPS}:d={TAIL}[tail];[pop][seg][tail]concat=n=3:v=1:a=0,format=yuv420p[v]")
    g = 10 ** (VO_GAIN_DB / 20)
    # audio: the 2-pop beep, then the narration ONLY (the section render's own track, which is narration alone), low; then silence
    fa_ = (f"sine=f=1000:d={1/FPS:.5f}:sample_rate=48000,volume=0.5,aformat=channel_layouts=stereo,apad=whole_dur={LEAD}[beep];"
           f"[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g:.4f},apad=whole_dur={D},atrim=0:{D}[ref];"
           f"anullsrc=r=48000:cl=stereo,atrim=0:{TAIL}[at];[beep][ref][at]concat=n=3:v=0:a=1[a]")
    run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{fa:.5f}', '-an', '-i', str(FILM), '-vn', '-i', str(SECS[sec]['file']),
         '-filter_complex', fv + ';' + fa_, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-c:a', 'pcm_s16le', str(out)])
    return out

def build(only=None):
    segs = list(csv.DictReader(open(OUT / 'segments.csv')))
    for r in json.load(open(OUT / 'reels.json')):
        if only and r['id'] != only and not r['id'].startswith(only): continue
        files = [build_segment(s) for s in segs if s['reel'] == r['id']]
        lst = SCR / f"{r['id']}.txt"; lst.write_text(''.join(f"file '{f}'\n" for f in files))
        run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c:v', 'libx264', '-preset', 'slow', '-crf', '27',
             '-tune', 'animation', '-g', '48', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-movflags', '+faststart', str(OUT / f"{r['id']}.mp4")])
        print(OUT / f"{r['id']}.mp4", round((OUT / f"{r['id']}.mp4").stat().st_size / 1e6, 2), 'MB', flush=True)

# passes: one Astra session each, grouped by sound world and kept to about 400 s of reel (a session's worth of work and video context)
PASSES = [['cubes', 'machines'], ['minds', 'maps'], ['charts1'], ['charts2'], ['charts3']]

def zips():
    """Self-contained zips, one per pass: the MASTER PROMPT, RUN_THIS_PART.txt, all CSVs and the word timings, and that pass's reels."""
    reels = json.load(open(OUT / 'reels.json'))
    common = [OUT / n for n in ('MASTER_PROMPT.txt', 'segments.csv', 'cues.csv', 'narration_words.json', 'reels.json')]
    groups = []
    for keys in PASSES:
        g = [r for r in reels if any(r['id'].split('_', 1)[1] == k or re.fullmatch(k + r'\d+', r['id'].split('_', 1)[1]) for k in keys)]
        if g: groups.append(g)
    left = [r for r in reels if not any(r in g for g in groups)]
    if left: groups.append(left)
    for z in ROOT.glob('review/astra/v8_graphics_part*.zip'): z.unlink()
    for i, g in enumerate(groups, 1):
        zp = ROOT / f'review/astra/v8_graphics_part{i}.zip'; top = f'v8_graphics_part{i}'
        parts = [f"{r['id']}_part{p}.wav" for r in g for p in range(1, r['parts'] + 1)]
        (SCR / 'RUN_THIS_PART.txt').write_text(
            f"Pass {i} of {len(groups)} of the v8 motion-graphics Foley.\n"
            f"Follow MASTER_PROMPT.txt in this folder for these reels ONLY: {', '.join(r['id'] for r in g)} "
            f"({sum(r['length_s'] for r in g):.1f} s of reel, {sum(len(r['segments']) for r in g)} segments).\n"
            f"The CSVs and the prompt cover every reel of the film; ignore the rows and sections for reels that are not in this zip.\n"
            f"Return exactly these files (48 kHz stereo WAV, each under 30 MB): {', '.join(parts)}\n"
            f"The reels' audio is the narration only (low) plus the 2-pop beeps: no music and no sound effects are in it. Never return the narration or beeps.\n")
        with zipfile.ZipFile(zp, 'w', zipfile.ZIP_STORED) as z:
            z.write(SCR / 'RUN_THIS_PART.txt', f'{top}/RUN_THIS_PART.txt')
            for f in common: z.write(f, f'{top}/{f.name}')
            for r in g: z.write(OUT / f"{r['id']}.mp4", f"{top}/{r['id']}.mp4")
        print(zp.name, round(zp.stat().st_size / 1e6, 2), 'MB', [r['id'] for r in g], round(sum(r['length_s'] for r in g), 1), 's', len(parts), 'parts')

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'plan': plan()
    elif cmd == 'words': words()
    elif cmd == 'build': build(sys.argv[2] if len(sys.argv) > 2 else None)
    elif cmd == 'zip': zips()
