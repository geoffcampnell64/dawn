"""Generate the light-Foley sound library with ElevenLabs Sound Effects (eleven_text_to_sound_v3; paid, one take per sound).
Reads sfx/light/library.json: [{"id": "cube_settle", "prompt": "...", "duration_s": 1.2}, ...]. A sound whose
sfx/light/lib/<id>.mp3 exists is skipped (never generated twice). Each call is logged in ledger/generations.csv.
Usage: python3 -I tools/sfx/gen_sfx.py [--dry] [id ...]"""
import csv, datetime, json, pathlib, sys, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
URL = 'https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192'
args = sys.argv[1:]; opt = lambda k, d: args[args.index(k) + 1] if k in args else d   # V11: --lib LIB.json --out DIR --tag TAG
libf = ROOT / opt('--lib', 'sfx/light/library.json'); tag = opt('--tag', 'light foley')
lib = json.loads(libf.read_text())
want = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] not in ('--lib', '--out', '--tag'))]
out = ROOT / opt('--out', 'sfx/light/lib'); out.mkdir(parents=True, exist_ok=True)
for s in lib:
    if want and s['id'] not in want: continue
    f = out / f"{s['id']}.mp3"
    if f.exists(): print('skip', s['id']); continue
    body = {'text': s['prompt'], 'duration_seconds': s['duration_s'], 'prompt_influence': 0.6, 'model_id': 'eleven_text_to_sound_v3'}
    if '--dry' in sys.argv: print(json.dumps(body)); continue
    req = urllib.request.Request(URL, json.dumps(body).encode(), {'Content-Type': 'application/json', 'xi-api-key': 'proxy'})
    with urllib.request.urlopen(req, timeout=180) as r:
        data, cost = r.read(), r.headers.get('character-cost') or ''
    f.write_bytes(data)
    with open(ROOT / 'ledger/generations.csv', 'a', newline='') as fh:
        csv.writer(fh).writerow([datetime.date.today().isoformat(), f"SFX-{s['id']}", 'elevenlabs-api', 'eleven_text_to_sound_v3',
                                 f"{tag} ({s['duration_s']} s)", cost or 'no cost header', 'pending'])
    print('saved', f, len(data), flush=True); time.sleep(1)
