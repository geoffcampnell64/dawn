"""L137 question fix (Geoff, 15 Dec: "I would be happy to re-record that last ElevenLabs line in the call to action"): record the new
question sentence of L137, "You might also write to them with one question: what is your plan for keeping AI under human control,
and for sharing its gains before 2030?" (matches the letter and question card in motion/src/p7/Act.tsx). Same voice, model, endpoint
and request as tools/vo/gen_lines.py (Nikita FFWn2gkdfM9NuC7y9yVZ, eleven_v4, mp3_44100_128, no voice_settings, no previous/next
text; the key is injected by the network proxy). Paid: ONE request per take named on the command line; an existing take is skipped.
Usage: python3 -I tools/vo/l137_question.py a
Writes vo/P7/takes/L137q_<take>.mp3 + .words.json (raw ElevenLabs alignment) and a ledger row per take.
The splice into vo/P7/L137.mp3 is tools/vo/l137_splice.py.
"""
import base64, csv, datetime, json, pathlib, sys, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/vo'))
from gen_lines import MODEL, URL, VOICE, tts, words_from   # noqa: E402

SCRIPT = ("You might also write to them with one question: what is your plan for keeping AI under human control, "
          "and for sharing its gains before 2030?")
TEXT = tts(SCRIPT)
OUT = ROOT / 'vo/P7/takes'

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    print('TTS text:', TEXT, f'({len(TEXT)} chars)')
    for take in sys.argv[1:]:
        mp3 = OUT / f'L137q_{take}.mp3'
        if mp3.exists():
            print('exists, skipped (no call)', mp3); continue
        req = urllib.request.Request(URL, json.dumps({'text': TEXT, 'model_id': MODEL}).encode(), {'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                raw = r.read(); hdr = dict(r.headers)
        except urllib.error.HTTPError as e:
            raise SystemExit(f'HTTP {e.code} {e.read()[:300]!r} (no retry)')
        d = json.loads(raw)
        credits = next((hdr[k] for k in hdr if k.lower() == 'character-cost'), None) or len(TEXT)
        mp3.write_bytes(base64.b64decode(d['audio_base64']))
        (OUT / f'L137q_{take}.words.json').write_text(json.dumps(words_from(d['alignment']), separators=(',', ':')))
        with open(ROOT / 'ledger/generations.csv', 'a', newline='', encoding='utf-8') as f:
            csv.writer(f).writerow([datetime.date.today().isoformat(), 'VO-L137q', 'elevenlabs', MODEL, f'l137_question take {take}', credits, 'y',
                                    f'{mp3.relative_to(ROOT)}: L137 question sentence (keeping AI under human control + its gains), Nikita {VOICE}; spliced into vo/P7/L137.mp3 (old take L137_pre15dec.mp3)'])
        print('saved', mp3, 'credits', credits)
