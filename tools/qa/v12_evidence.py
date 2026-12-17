"""V12 per-note evidence for Geoff's check page: for each note, V11 and V12 clips of the same moment (from the final mixes) and a V12
picture still. Writes review/v12/page/ (clips/*.mp3, stills/*.jpg, notes.json). Usage: python3 -I tools/qa/v12_evidence.py"""
import json, re, subprocess, pathlib
ROOT = pathlib.Path('/home/user/Dawn'); F = ROOT / 'renders' / 'FILM'; OUT = ROOT / 'review' / 'v12' / 'page'
(OUT / 'clips').mkdir(parents=True, exist_ok=True); (OUT / 'stills').mkdir(exist_ok=True)
A11, A12, P12 = F / 'v11_stems' / 'V11_mix_final.flac', F / 'v12_stems' / 'V12_mix_final.flac', F / 'Dawn_v12_picture.mp4'
W = {'1': [(52, 64)], '2': [(92, 104)], '3': [(338, 349)], '4': [(346, 358)], '5': [(292, 304)], '6': [(335, 345)], '7': [(192, 204)],
     '8': [(54, 66), (283, 295)], '9': [(318, 330)], '10': [(384, 396)], '11': [(396, 418)], '12': [(403, 413)], '13': [(436, 447)],
     '14': [(475, 485)], '15': [(486, 500)], '16': [(522, 538)], '17': [(1650, 1662)], '18': [(545, 553)], '19': [(562, 577)],
     '20': [(565, 575)], '21': [(600, 612)], '22': [(583.6, 591)], '23': [(663, 672)], '24': [(716, 724), (730, 741), (814, 824), (1259, 1264)],
     '25': [(754, 766)], '26': [(779, 789)], '27': [(900, 912)], '28': [(975, 988)], '29': [(1020, 1032)], '30': [(1073, 1080)],
     '31': [(1136, 1147)], '32': [(1160, 1172)], '33': [(1500, 1512)], '34': [(1207.5, 1214)], '35': [(1227, 1240)], '36': [(1095, 1107)],
     '37': [(1269, 1281)], '38': [(1362, 1374)], '39': [(1458, 1465)], '40': [(1500, 1512)], '41': [(1528, 1540)], '42': [(1445, 1457)],
     '43': [(1466, 1478)], '44': [(1562, 1574)], '45': [(1708, 1716)], '46': [(1719.5, 1729)], '47': [(1771, 1780)], '48': [(1778, 1790)],
     '49': [(1823, 1833)], '50': [(372, 381)], '51': [(1851, 1862)], '52': [(1882, 1894)], '53': [(2040, 2052)], '54': [(2100, 2112)],
     '55': [(1605, 1614)], '56': [(2184, 2194)], '57': [(2172, 2178)], '58': [(2266, 2277)], '59': [(2586, 2594)]}
plan = open(ROOT / 'review' / 'v11' / 'fix_plan_v12.md').read()
rows = {m[0]: dict(note=m[1], route=m[2], fix=m[3], check=m[4]) for m in re.findall(r'^\| (\d+) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \|$', plan, re.M)}
checks = json.load(open(ROOT / 'review' / 'v12' / 'checks.json'))
out = []
for n, wins in W.items():
    r = dict(n=n, **rows[n], clips=[], still=None, checks=[c for c in checks if n in re.split(r'[/,]', c['note'])])
    for i, (a, b) in enumerate(wins):
        c = dict(a=a, b=b)
        for tag, src in (('v11', A11), ('v12', A12)):
            f = f'clips/n{n}_{i}_{tag}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(b - a), '-i', str(src), '-af', 'afade=t=in:d=0.15,areverse,afade=t=in:d=0.3,areverse',
                            '-c:a', 'libmp3lame', '-b:a', '112k', str(OUT / f)], check=True); c[tag] = f
        r['clips'].append(c)
    t = (wins[0][0] + wins[0][1]) / 2; f = f'stills/n{n}.jpg'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', str(P12), '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '5', str(OUT / f)], check=True)
    r['still'] = f; out.append(r); print(n, end=' ', flush=True)
json.dump(out, open(OUT / 'notes.json', 'w'), indent=1); print('\nwrote', len(out), 'notes')
