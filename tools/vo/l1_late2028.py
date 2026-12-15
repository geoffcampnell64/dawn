"""L1 date fix (Geoff, 15 Dec, option A): record the new first sentence of L1, "By late twenty twenty-eight, machines will
likely be doing more of the world's thinking work than every person on Earth combined." Same voice, model and endpoint as
tools/vo/gen_lines.py (paid: one request per take; takes named on the command line, each generated once).
Usage: python3 -I tools/vo/l1_late2028.py a b
Writes vo/P1/coldopen/takes/L01s1_late2028_<take>.mp3 + .words.json and a ledger row per take.
"""
import base64, csv, datetime, json, pathlib, sys, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
VOICE, MODEL = 'FFWn2gkdfM9NuC7y9yVZ', 'eleven_v4'
URL = f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128'
TEXT = ("By late twenty twenty-eight, machines will likely be doing more of the world's thinking work "
        "than every person on Earth combined.")
OUT = ROOT / 'vo/P1/coldopen/takes'; OUT.mkdir(parents=True, exist_ok=True)

def words(al):
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    out, cur, s = [], '', None
    for c, a, b in zip(ch, st, en):
        if c == ' ':
            if cur: out.append([cur, s, e]); cur = ''
            continue
        if not cur: s = a
        cur += c; e = b
    if cur: out.append([cur, s, e])
    return out

for take in sys.argv[1:]:
    mp3 = OUT / f'L01s1_late2028_{take}.mp3'
    if mp3.exists():
        print('exists, skipped', mp3); continue
    req = urllib.request.Request(URL, json.dumps({'text': TEXT, 'model_id': MODEL}).encode(),
                                 {'Content-Type': 'application/json', 'xi-api-key': 'proxy'})
    with urllib.request.urlopen(req, timeout=300) as r:
        d = json.loads(r.read()); cost = r.headers.get('character-cost') or r.headers.get('x-character-count') or str(len(TEXT))
    mp3.write_bytes(base64.b64decode(d['audio_base64']))
    (OUT / f'L01s1_late2028_{take}.words.json').write_text(json.dumps(words(d['alignment'])))
    with open(ROOT / 'ledger/generations.csv', 'a', newline='') as f:
        csv.writer(f).writerow([datetime.date.today().isoformat(), 'VO-L1s1', 'elevenlabs', MODEL, f'l1_late2028 take {take}', cost, 'pending'])
    print('saved', mp3, 'cost', cost)
