"""Re-record VO lines: ONE ElevenLabs take per line id (paid; no retries), text read from script/parts/*.txt.
Usage: python3 -I tools/vo/gen_lines.py [--dry] [--prompt-id v5] [--keep-as v4] L21 L25 ...
  --dry   print the folder, TTS text and character count for each line; no API call, nothing written.
  --match-only   redo the loudness match (step 5) from the raw take in the scratchpad; no API call.

Per line:
  1. Find the Part folder whose lines.json lists the line (vo/P1 ... vo/P7).
  2. TTS text = script text with years/decades written as words and METR as "Meter" (same tts() as the P2-P7 takes;
     names such as "Alpöge" are sent as written, which is what the current takes used).
  3. POST text-to-speech/<voice>/with-timestamps (voice Nikita FFWn2gkdfM9NuC7y9yVZ, model eleven_v4,
     mp3_44100_128, no voice_settings; the key is injected by the network proxy). Raw response -> scratchpad.
  4. Keep the old take: Lnn.mp3 -> Lnn_v4.mp3, Lnn.words.json -> Lnn_v4.words.json (P1 has no per-line words files:
     the old words are copied out of vo/P1/words.json). Then write the new Lnn.mp3 + Lnn.words.json.
     A line whose Lnn_v4.mp3 already exists is skipped (never generated twice).
     A NEW line (listed in lines.json, but with no Lnn.mp3 on disk yet; add its entry first) keeps no old take and is
     loudness-matched to the line before it in lines.json.
  5. Loudness: integrated loudness (EBU R128) of the new take is matched to the old take of the same line when they
     differ by >= 0.5 LU (gain + libmp3lame 128k re-encode; duration is unchanged). The unprocessed take stays in the
     scratchpad.
  6. Append a row to ledger/generations.csv.
Run tools/vo/vo_layout.py afterwards for each affected Part."""
import base64, csv, datetime, json, re, shutil, subprocess, sys, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VOICE, MODEL = 'FFWn2gkdfM9NuC7y9yVZ', 'eleven_v4'
URL = f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128'
SCRATCH = Path('/tmp/claude-0/s/986688174226/scratchpad/tts/raw')
MATCH_LU = 0.5

ones = ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen '
        'seventeen eighteen nineteen').split()
tens = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()


def two(n):
    return ones[n] if n < 20 else tens[n // 10] + ('' if n % 10 == 0 else '-' + ones[n % 10])


def year(y):
    a, b = divmod(y, 100)
    if 2000 <= y < 2010: return 'two thousand' + ('' if b == 0 else ' and ' + ones[b])
    return two(a) + ' ' + ('hundred' if b == 0 else ('oh ' + ones[b] if b < 10 else two(b)))


def decade(y):
    plural = {'twenty': 'twenties', 'thirty': 'thirties', 'forty': 'forties', 'fifty': 'fifties', 'sixty': 'sixties',
              'seventy': 'seventies', 'eighty': 'eighties', 'ninety': 'nineties'}
    return re.sub(r'(\w+)$', lambda m: plural.get(m.group(1), m.group(1) + 's'), year(y))


def tts(t):
    t = re.sub(r'\b(1[89]\d\d|20\d\d)s\b', lambda m: decade(int(m.group(1))), t)
    t = re.sub(r'\b(1[89]\d\d|20\d\d)\b', lambda m: year(int(m.group(1))), t)
    return t.replace('METR', 'Meter')


def script_line(lid):
    for f in sorted((ROOT / 'script/parts').glob('*.txt')):
        for l in open(f, encoding='utf-8'):
            if l.startswith(lid + ':'): return l.split(':', 1)[1].strip()
    raise SystemExit(f'{lid}: not in script/parts')


def part_of(lid):
    hits = [p.parent for p in sorted((ROOT / 'vo').glob('*/lines.json'))
            if any(l['line'] == lid for l in json.load(open(p, encoding='utf-8'))['lines'])]
    if len(hits) != 1: raise SystemExit(f'{lid}: found in {hits}')
    entry = [l for l in json.load(open(hits[0] / 'lines.json', encoding='utf-8'))['lines'] if l['line'] == lid][0]
    return hits[0], entry['file']


def loudness(p):
    """Integrated loudness (LUFS, 0.01 LU) and true peak (dBTP), from ffmpeg loudnorm's analysis."""
    err = subprocess.run(['ffmpeg', '-nostats', '-i', str(p), '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    j = json.loads(err[err.rindex('{'):err.rindex('}') + 1])
    return float(j['input_i']), float(j['input_tp'])


def match(raw_mp3, ref_mp3, out_mp3):
    """Copy raw_mp3 to out_mp3, matched to ref_mp3's integrated loudness when they differ by >= MATCH_LU. A libmp3lame
    re-encode alone moves loudness (~-0.4 LU), so the gain is corrected once against the encoded result."""
    i_ref, _ = loudness(ref_mp3); i_raw, _ = loudness(raw_mp3)
    if abs(i_ref - i_raw) < MATCH_LU:
        shutil.copy(raw_mp3, out_mp3); return i_ref, i_raw, 0.0
    enc = lambda g: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw_mp3), '-af', f'volume={g:.2f}dB',
                                    '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', str(out_mp3)], check=True)
    g = i_ref - i_raw; enc(g)
    g += i_ref - loudness(out_mp3)[0]; enc(g)
    return i_ref, i_raw, round(g, 2)


def words_from(al):
    ch, s, e = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    words, cur = [], None
    for c, a, b in zip(ch, s, e):
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if cur is None: cur = [c, a, b]
        else: cur[0] += c; cur[2] = b
    if cur: words.append(cur)
    return [[w, round(a, 3), round(b, 3)] for w, a, b in words]


def gen(lid, prompt_id, keep='v4'):
    folder, fname = part_of(lid)
    stem = Path(fname).stem
    mp3, wj = folder / fname, folder / f'{stem}.words.json'
    old_mp3, old_wj = folder / f'{stem}_{keep}.mp3', folder / f'{stem}_{keep}.words.json'
    if old_mp3.exists():
        print(f'{lid}: {old_mp3.name} exists, already re-recorded; skipped (no call)'); return None
    new_line = not mp3.exists()
    if new_line:                       # a new line: loudness reference = the previous line's take
        L = json.load(open(folder / 'lines.json', encoding='utf-8'))['lines']
        i = [l['line'] for l in L].index(lid); assert i > 0, lid
        ref_mp3 = folder / L[i - 1]['file']
    text = tts(script_line(lid))
    assert not re.search(r'\d', text), (lid, text)
    req = urllib.request.Request(URL, data=json.dumps({'text': text, 'model_id': MODEL}).encode(),
                                 headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            raw = r.read(); hdr = dict(r.headers)
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{lid}: HTTP {e.code} {e.read()[:300]!r} (no retry)')
    SCRATCH.mkdir(parents=True, exist_ok=True)
    (SCRATCH / f'{lid}.raw.json').write_bytes(raw)
    (SCRATCH / f'{lid}.headers.json').write_text(json.dumps(hdr, indent=1))
    d = json.loads(raw)
    credits = next((hdr[k] for k in hdr if k.lower() == 'character-cost'), None) or len(text)
    # keep the old take
    if not new_line:
        old_words = json.load(open(wj, encoding='utf-8')) if wj.exists() else \
            json.load(open(folder / 'words.json', encoding='utf-8'))[lid]
        shutil.move(mp3, old_mp3)
        if wj.exists(): shutil.move(wj, old_wj)
        else: old_wj.write_text(json.dumps(old_words, separators=(',', ':')), encoding='utf-8')
        ref_mp3 = old_mp3
    # new take
    raw_mp3 = SCRATCH / f'{lid}.raw.mp3'
    raw_mp3.write_bytes(base64.b64decode(d['audio_base64']))
    words = words_from(d['alignment'])
    wj.write_text(json.dumps(words, separators=(',', ':')), encoding='utf-8')
    i_old, i_new, gain = match(raw_mp3, ref_mp3, mp3)
    i_fin, pk_fin = loudness(mp3)
    with open(ROOT / 'ledger/generations.csv', 'a', newline='', encoding='utf-8') as f:
        csv.writer(f).writerow([datetime.date.today().isoformat(), f'VO-{lid}', 'elevenlabs', MODEL, prompt_id, credits, 'y',
                                f'{mp3.relative_to(ROOT)} ' + (f'new line (Nikita {VOICE}); loudness matched to {ref_mp3.name}'
                                if new_line else f're-record (Nikita {VOICE}); old take {old_mp3.name}')])
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)],
                               capture_output=True, text=True).stdout)
    res = dict(line=lid, part=folder.name, chars=len(text), credits=credits, dur=round(dur, 3), I_old=i_old,
               I_raw=i_new, gain_db=gain, I_final=i_fin, peak_final=pk_fin)
    print(json.dumps(res), flush=True)
    return res


def main():
    args = sys.argv[1:]
    dry = '--dry' in args
    prompt_id = args[args.index('--prompt-id') + 1] if '--prompt-id' in args else 'v5'
    keep = args[args.index('--keep-as') + 1] if '--keep-as' in args else 'v4'   # suffix for the old take (a line re-recorded twice: --keep-as v5)
    ids = [a for a in args if re.fullmatch(r'L\d+', a)]
    if '--match-only' in args:   # redo step 5 from the raw take kept in the scratchpad (free, no API call)
        for lid in ids:
            folder, fname = part_of(lid); stem = Path(fname).stem
            r = match(SCRATCH / f'{lid}.raw.mp3', folder / f'{stem}_{keep}.mp3', folder / fname)
            print(lid, 'I_old %.2f I_raw %.2f gain %.2f' % r, 'I_final %.2f TP %.2f' % loudness(folder / fname))
        return
    if dry:
        for lid in ids:
            folder, fname = part_of(lid); t = tts(script_line(lid))
            print(f'{lid} -> {folder.relative_to(ROOT)}/{fname} ({len(t)} chars)\n  {t}')
        print('total chars', sum(len(tts(script_line(l))) for l in ids))
        return
    for lid in ids: gen(lid, prompt_id, keep)


if __name__ == '__main__':
    main()
