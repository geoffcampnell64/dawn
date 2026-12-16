#!/bin/bash
# FILM v8 (STAGED 15 Dec, NOT queued: Geoff gives the go; then move to render_queue/jobs/ once every v8 section render exists).
# = v7 + assemble_film_v3.sh v3.7: the three Astra stems built at assembly on this manifest (graphics +3 dB with the music ducking under
# it only; B-roll beds 0 dB; room tone 0 dB), all v7-clock placements shifted by review/v8/p7_vo_shift.json (P7 +2.291667 s after 78.673,
# the L137 re-record; also moves the P7 coin Foley to the v8 COIN_AT 240.917), the light pass with the Astra/text-tick mutes
# (review/astra/v8_graphics/light_mute_v8.csv from tools/sfx/build_light_mute_v8.py --with-part2: astra + v8-part2 + silent-text + the P7
# whoosh, 599 keys, 600 spotting rows), the v8 score (review/music/stems/music_v8.wav, built on P7 +2.2917 s, length must match within
# 0.05 s), local Astra trims from the dry-run contrast check (review/v8/mix_trims_v8.json) and the voice contrast report in the manifest
# with the designed crescendo exempt (review/v8/contrast_except_v8.json; never blocks).
# Dry run of the same flags on the v7 renders + shifted P7 audio: 15 Dec (scratchpad v8asm/dry).
set -euo pipefail
cd /home/user/Dawn
# guard: every newest section render must have the v8 code length (frames from motion/src *_FRAMES, checked 15 Dec). COIN-END is the
# approved v04 render (Geoff signed off; 342 fr, 14.25 s; the code would now give 346): the film is then 2615.958 s = music_v8.wav.
python3 -I - <<'PY'
import glob, re, subprocess, sys
want = {'P1/OPENING': [1175], 'P1/SECTION-A': [4005], 'P1/SECTION-B': [3075], 'P1/SECTION-C': [2657], 'P2/P2A': [5438], 'P2/P2B': [7498],
        'P3/P3A': [5165], 'P3/P3B': [6836], 'P4/P4': [6680], 'P5/P5': [7646], 'P6/P6': [6255], 'P7/P7': [6011], 'P7/COIN-END': [342]}
vk = lambda p: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', p)]
bad = []
for k, ok in want.items():
    fs = sorted([f for f in glob.glob(f'renders/{k}_v*.mp4') if '_silent' not in f and '_picture' not in f], key=vk)
    if k == 'P1/OPENING': fs = sorted(glob.glob('renders/P1/OPENING_v*_score.mp4'), key=vk) or fs
    if not fs: bad.append(f'{k}: no render'); continue
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', fs[-1]],
                             capture_output=True, text=True).stdout.strip().strip(','))
    if not any(abs(d * 24 - f) < 0.5 for f in ok): bad.append(f'{fs[-1]}: {d * 24:.1f} fr, v8 code {ok}')
ce = sorted(glob.glob('renders/P7/COIN-END_v*.mp4'), key=vk)
if not ce or not ce[-1].endswith('COIN-END_v04.mp4'): bad.append(f'COIN-END: newest is {ce[-1] if ce else None}, the approved one is v04')
m = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'review/music/stems/music_v8.wav'],
                         capture_output=True, text=True).stdout.strip().strip(','))
if abs(m - 62783 / 24) > 0.05: bad.append(f'music_v8.wav is {m:.3f} s, the v8 film (COIN-END v04) is 2615.958 s')
if bad: sys.exit('v8 section renders not ready:\n  ' + '\n  '.join(bad))
PY
python3 -I tools/sfx/build_light_mute_v8.py review/astra/v8_graphics/light_mute_v8.csv --with-part2
MUSIC_CUES=music/cues_v1.json MUSIC_PRE=review/music/stems/music_v8.wav MUSIC_TARGET=15 LIGHT_SFX=1 \
LIGHT_MUTE=review/astra/v8_graphics/light_mute_v8.csv ASTRA=1 CLOCK_SHIFT=review/v8/p7_vo_shift.json \
ASTRA_TRIMS=review/v8/mix_trims_v8.json CONTRAST_EXCEPT=review/v8/contrast_except_v8.json MUSIC_LEN_TOL=0.05 \
LOUD_I=-14 LOUD_TP=-1 FILM_GRAIN=0 NO_PROXIES=1 VENC="-c:v libx265 -preset medium -crf 20 -pix_fmt yuv420p10le -tag:v hvc1 -x265-params aq-mode=3:log-level=error" bash tools/edit/assemble_film_v3.sh
