"""V11 Astra packages (Geoff, 16 Dec): one muted reel per Part from the V11 picture, with a 2-pop leader, burnt-in shot ID / film time /
reel time and the narration as subtitles; cues.csv built from review/v11/astra_brief.md (the brief Geoff reviewed); RUN_THIS_PART.txt.
Writes review/astra/v11/part<P>/ (reel_P<P>.ass, cues.csv, RUN_THIS_PART.txt, encode.sh). The encodes run from render_queue.
Usage: python3 -I tools/astra/v11_package.py"""
import json, re, csv, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'review' / 'astra' / 'v11'; PIC = ROOT / 'renders' / 'FILM' / 'Dawn_v11_picture.mp4'
S = json.load(open(ROOT / 'review' / 'v11' / 'scenes' / 'shots.json')); SH = {s['id']: s for s in S}
LEAD, TAIL = 2.0, 1.0
NAMES = {0: 'Cold open', 1: 'Part One', 2: 'Part Two', 3: 'Part Three', 4: 'Part Four', 5: 'Part Five', 6: 'Part Six', 7: 'Part Seven'}
span = {p: (min(s['t0'] for s in S if s['id'].startswith(f'{p}-')), max(s['t1'] for s in S if s['id'].startswith(f'{p}-'))) for p in range(8)}
# realistic B-roll sound goes to ElevenLabs (Geoff, quiz 16 Dec); Astra leaves these silent unless MIXED gives it a graphic layer
FOLEY = ['By late 2028', 'every person on Earth', 'adults go to work', 'physical work runs', 'robot arms', '5 million', 'Unitree', '| port',
         'foundation', 'park', 'power grid controls', 'Drone', 'jets', 'militaries deciding', 'grids and water', 'nuclear launch',
         'channel for reporting', "people's leverage", "the researchers' paper", 'nominally in charge', 'pages stacking', '"passed"', 'a decade to approve', 'whole medical literature', 'grocery', 'label printer', 'guaranteed job', 'trail work', 'micropipette',
         'mosquitoes', 'doctor in China', 'cleaning their air', 'heart disease', 'ageing', 'dirty early', 'installing solar', 'sodium',
         'transformers', 'special zones', 'copies itself', 'hard years', 'steel, molten', 'drinking water', 'rail, shipyards', 'fermentation']
MIXED = {'Part Four card, power lines': 'nothing (the card is kept; the hum is Foley)',
         'fusion': 'the plasma warble, the ELEC graphs, NODE and GOOD on the AI steering; footage Foley is made elsewhere',
         'the Moon': 'ELEC on the launcher and lasers only; the radio chatter, Quindar beeps, breathing and machines are Foley',
         'carbon removal': 'the CO2 peak as a tone turning down, and any graph; the fans, rain, rivers, sea and rock are Foley',
         'tutors, languages': 'the pure tones for the graphics; the whale clicks and telescope mechanics are Foley',
         'monitoring, coral': 'the gentle NODE; coral water and forestry robots are Foley',
         # paper, highlighter, pens and stamps are noise by nature: ElevenLabs makes them (several takes, so they never repeat)
         'one AI researcher, one week': 'the CLOCK speeding up with the hand, and keep the ZIP on the yellow line; the paper stacking is Foley',
         'the number / date line': 'PLUCK on the line and NODE scaled to the activity; the papers dropping are Foley',
         'professionals vs 24 AI copies': 'the AI side only (right): NODE scaled to the count, PLUCK per output dot, NODE speeding up per doubling, the held CHORD when done; the people side (left: papers, pens) is Foley',
         'special zones at ports': 'nothing (port and paper stamps are Foley)',
         'what you can do': 'GOOD plucks on the list; the writing is Foley'}
def shot_range(f):
    ids = re.findall(r'\d-\d\d', f)
    if not ids: return None
    a, b = SH[ids[0]], SH[ids[-1]]; return a['t0'], b['t1'], ids[0] + ('' if len(ids) == 1 else ' to ' + ids[-1])
rows = []
for line in open(ROOT / 'review' / 'v11' / 'astra_brief.md'):
    m = re.match(r'\|\s*([0-9][^|]*?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*$', line)
    if not m: continue
    r = shot_range(m.group(1))
    if not r: continue
    moment, brief = m.group(2), m.group(3)
    mix = next((v for k, v in MIXED.items() if k in moment), None)
    if re.match(r'(Keep \(silent\)|Nothing|Silent)', brief) or ('Card:' in brief and mix is None and 'keep' in brief): who = 'SILENT'
    elif mix: who, brief = 'FOLEY+ASTRA', f'ASTRA: {mix}. (Full brief: {brief})'
    elif any(k.strip('| ') in moment or (k.startswith('|') and moment.strip() == k.strip('| ')) for k in FOLEY): who = 'FOLEY'
    else: who = 'ASTRA'
    if who == 'FOLEY': who, brief = 'SILENT', 'Real footage: no sound (Geoff, 17 Dec: B-roll gets no audio, only animated scenes). ' + brief
    elif who == 'FOLEY+ASTRA': who = 'ASTRA'   # only its graphic layer; any footage in it stays silent
    rows.append(dict(t0=r[0], t1=r[1], shots=r[2], who=who, moment=moment, brief=brief))
ts = lambda s: sum(float(a) * k for a, k in zip(s.replace(',', '.').split(':'), [3600, 60, 1]))
cues = [(ts(a), ts(c), re.sub(r'\s+', ' ', t).strip()) for a, c, t in re.findall(r'(\d\d:\d\d:\d\d,\d+) --> (\d\d:\d\d:\d\d,\d+)\n(.*?)(?:\n\n|\Z)',
        open(ROOT / 'review' / 'v8' / 'delivery' / 'Dawn_v8_en.srt').read(), re.S)]
def ass_t(x):
    x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h}:{m:02d}:{s:05.2f}'
def mmss(x): return f'{int(x // 60)}:{x % 60:05.2f}'
for p in range(8):
    a, b = span[p]; d = OUT / f'part{p}'; d.mkdir(parents=True, exist_ok=True); off = LEAD - a; reel = LEAD + (b - a) + TAIL
    ev = [f'Dialogue: 0,{ass_t(LEAD + s["t0"] - a)},{ass_t(LEAD + s["t1"] - a)},Top,,0,0,0,,{s["id"]}' for s in S if s['id'].startswith(f'{p}-')]
    ev += [f'Dialogue: 0,{ass_t(c0 + off)},{ass_t(c1 + off)},Sub,,0,0,0,,{t}' for c0, c1, t in cues if c1 > a and c0 < b]
    ev += ['Dialogue: 0,0:00:00.00,0:00:02.00,Top,,0,0,0,,' + f'{NAMES[p]} · 2-pop at 0.000 s · picture starts at 2.000 s']
    (d / f'reel_P{p}.ass').write_text('[Script Info]\nScriptType: v4.00+\nPlayResX: 960\nPlayResY: 540\n\n[V4+ Styles]\n'
        'Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Alignment, MarginL, MarginR, MarginV, BorderStyle, Outline, Shadow\n'
        'Style: Top,DejaVu Sans,20,&H00FFFF00,&H00000000,&H80000000,1,7,12,12,10,3,1,0\n'
        'Style: Sub,DejaVu Sans,18,&H00FFFFFF,&H00000000,&H80000000,0,2,40,40,14,3,1,0\n\n[Events]\n'
        'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + '\n'.join(ev) + '\n')
    with open(d / 'cues.csv', 'w', newline='') as fh:
        w = csv.writer(fh); w.writerow(['reel_in_s', 'reel_out_s', 'film_in', 'film_out', 'shots', 'who', 'moment', 'brief'])
        for r in rows:
            i0, i1 = max(r['t0'], a), min(r['t1'], b)
            if i1 - i0 < 0.3: continue
            w.writerow([f'{LEAD + i0 - a:.2f}', f'{LEAD + i1 - a:.2f}', mmss(i0), mmss(i1), r['shots'], r['who'], r['moment'], r['brief']])
    n = sum(1 for r in rows if max(r['t0'], a) < min(r['t1'], b) - 0.3)
    (d / 'RUN_THIS_PART.txt').write_text(f'{NAMES[p]}: reel_P{p}.mp4, {reel:.3f} s ({b - a:.1f} s of picture, film {mmss(a)} to {mmss(b)}).\n'
        f'cues.csv: {n} rows. Import motifs.py (the approved motif bank, in this folder) and reuse it; do not change it.\n'
        f'Return: P{p}_astra.wav (48 kHz, 24-bit, stereo, exactly {reel:.3f} s, aligned to reel frame 0) and REPORT.txt.\n'
        f'If the WAV is over 30 MB, split it at whole seconds into P{p}_astra_part1.wav, _part2.wav ... and list the split times in REPORT.txt.\n'
        'MOTIF BANK (approved by the director): motifs.py and MOTIF_REPORT.txt are in this folder; import motifs.py unchanged (default seed 11).\n'
        'For the held "task done" chord (Part One, 1-18: while the finished square holds), use CHORD_original_4s.wav as given; elsewhere\n'
        'CHORD_done() from motifs.py.\n')
    vf = (f"[0:v]trim=start={a:.4f}:end={b:.4f},setpts=PTS-STARTPTS,scale=960:540:flags=bicubic,format=yuv420p,"
          f"tpad=start_duration={LEAD}:stop_duration={TAIL}:color=black,drawbox=x=0:y=0:w=iw:h=ih:color=white:t=fill:enable='eq(n\\,0)',"
          f"drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6:x=w-tw-12:y=10:"
          f"text='reel %{{pts\\:hms}}   film %{{pts\\:hms\\:{a - LEAD:.3f}}}',ass={d / f'reel_P{p}.ass'}[v]")
    (d / 'encode.sh').write_text('#!/bin/bash\nset -euo pipefail\n'
        f'ffmpeg -v error -y -ss {max(0, a - 1):.3f} -i {PIC} -f lavfi -i "sine=f=1000:sample_rate=48000:d={reel:.3f}" -filter_complex '
        f'"[0:v]trim=start={min(1, a):.4f},setpts=PTS-STARTPTS[s];' + vf.replace('[0:v]trim=start=' + f'{a:.4f}', '[s]trim=start=0').replace(f':end={b:.4f}', f':end={b - a:.4f}') +
        f';[1:a]volume=enable=\'gte(t,0.0417)\':volume=0[aud]" -map "[v]" -map "[aud]" -c:v libx264 -preset veryfast -crf 30 -maxrate 700k -bufsize 1400k '
        f'-r 24 -c:a aac -b:a 64k -t {reel:.3f} {d / f"reel_P{p}.mp4"}\n')
    print(p, NAMES[p], f'{b - a:6.1f} s picture,', n, 'cue rows')
print('rows by who:', {k: sum(1 for r in rows if r['who'] == k) for k in ['ASTRA', 'FOLEY', 'FOLEY+ASTRA', 'SILENT']})
