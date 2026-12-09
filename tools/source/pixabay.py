"""Search Pixabay videos (AI-tagged clips are dropped; uploads with id >= 200000, after realistic AI video arrived, are marked NEW: check them hard) (free licence, no attribution required; we credit anyway) and make a contact sheet to pick from.
The key is read from the environment variable PIXABAY_API_KEY (Pixabay only accepts it in the query string); it is never printed.
Usage:
  python3 -I tools/source/pixabay.py ROOT SHOT "query" ["query 2" ...]   ->  gen/broll/<SHOT>/sheet.jpg + cands.json
  python3 -I tools/source/pixabay.py ROOT SHOT --get N [large|medium]     ->  downloads candidate N to assets/broll/<SHOT>_<id>.mp4"""
import io, json, os, subprocess, sys, urllib.parse
from pathlib import Path
from PIL import Image, ImageDraw
ROOT, SHOT, ARGS = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
KEY = os.environ.get('PIXABAY_API_KEY')
if not KEY: sys.exit('PIXABAY_API_KEY is not set (add it in the environment settings, then resume the session)')
D = ROOT / 'gen' / 'broll' / SHOT; D.mkdir(parents=True, exist_ok=True)
get = lambda url: subprocess.run(['curl', '-sS', '-m', '120', '-L', url], capture_output=True, check=True).stdout

if ARGS and ARGS[0] == '--get':
    c = json.load(open(D / 'cands.json'))[int(ARGS[1])]; size = ARGS[2] if len(ARGS) > 2 else 'large'
    v = c['videos'].get(size) or c['videos']['medium']
    out = ROOT / 'assets' / 'broll' / f"{SHOT}_{c['id']}.mp4"; out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(get(v['url']))
    with open(ROOT / 'assets' / 'broll' / 'CREDITS.txt', 'a') as f:
        f.write(f"{out.name} | Pixabay video {c['id']} by {c['user']} | Pixabay Content License | {c['pageURL']} | {v['width']}x{v['height']} {c['duration']}s\n")
    print(out, v['width'], v['height'], c['duration'], 's'); sys.exit(0)

cands = []
for q in ARGS:
    url = 'https://pixabay.com/api/videos/?' + urllib.parse.urlencode({'key': KEY, 'q': q, 'per_page': int(os.environ.get('PER', 30)), 'safesearch': 'true', 'order': 'popular'})
    for h in json.loads(get(url)).get('hits', []):
        big = max(v.get('width', 0) for v in h['videos'].values())
        ai = 'generated' in h['tags'].lower() or 'ai ' in (h['tags'].lower() + ' ')
        if ai: continue                                            # Pixabay tags AI clips "ai generated": never use them
        if big >= 1920 and all(h['id'] != c['id'] for c in cands): h['q'] = q; cands.append(h)   # 1080p minimum
json.dump(cands, open(D / 'cands.json', 'w'), indent=1)
W, H, C = 320, 180, 6
sheet = Image.new('RGB', (W * C, H * ((len(cands) + C - 1) // C or 1)))
for i, h in enumerate(cands):
    try:
        im = Image.open(io.BytesIO(get(h['videos']['tiny']['thumbnail'] or h['videos']['medium']['thumbnail']))).convert('RGB')
        im.thumbnail((W, H)); t = Image.new('RGB', (W, H)); t.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
    except Exception: t = Image.new('RGB', (W, H), (40, 0, 0))
    big = max(v.get('width', 0) for v in h['videos'].values())
    ImageDraw.Draw(t).text((4, 4), f"{i:02d}  {h['duration']}s  {big}p" + ('  NEW' if h['id'] >= 200000 else ''), fill=(255, 120, 120) if h['id'] >= 200000 else (255, 255, 0))
    sheet.paste(t, ((i % C) * W, (i // C) * H))
sheet.save(D / 'sheet.jpg', quality=85)
print(D / 'sheet.jpg', len(cands), 'candidates')
