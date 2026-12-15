"""Generate one music cue with ElevenLabs Music from a composition plan (music/plans/<name>.json).

Usage: python3 -I tools/music/gen_cue.py music/plans/vibe_C.json music/VIBE-C_v1.mp3 [--go]
Without --go it only prints the plan and its length (no request, no cost).
The API key is injected by the network proxy. Every paid call is logged in ledger/generations.csv.
ElevenLabs makes all of the music; this script only sends the plan and saves the file.
"""
import csv, datetime, json, pathlib, sys, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
URL = 'https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192'

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
spec = json.loads(src.read_text())
plan = spec['composition_plan']
parts = plan.get('sections') or plan.get('chunks')
total = sum(s['duration_ms'] for s in parts)
print(f"{spec['cue']}: {len(parts)} sections, {total / 1000:.1f} s -> {out}")
if '--go' not in sys.argv:
    print(json.dumps(plan, indent=1)); sys.exit(0)

model = spec.get('model_id', 'music_v1')
body = json.dumps({'composition_plan': plan, 'model_id': model, **spec.get('params', {})}).encode()
req = urllib.request.Request(URL, body, {'Content-Type': 'application/json', 'xi-api-key': 'proxy'})
with urllib.request.urlopen(req, timeout=600) as r:
    data, cost = r.read(), r.headers.get('character-cost') or r.headers.get('x-character-count') or ''
    hdrs = dict(r.headers)
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(data)
out.with_suffix('.json').write_text(json.dumps({'plan': str(src), 'model_id': model, 'song_id': hdrs.get('Song-Id') or hdrs.get('song-id'), 'headers': hdrs}, indent=1))
with open(ROOT / 'ledger/generations.csv', 'a', newline='') as f:
    csv.writer(f).writerow([datetime.date.today().isoformat(), spec['cue'], 'elevenlabs-api', model,
                            f'{src.name} ({total / 1000:.0f} s)', cost or 'no cost header', 'pending'])
print('saved', out, len(data), 'bytes; cost header:', cost or 'none')
