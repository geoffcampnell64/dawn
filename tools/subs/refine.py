"""Second whisper pass on the windows where the first pass skipped words (review/v8/subs/fast_windows.json from build_subs.py):
each window is re-transcribed alone with the expected script text as the prompt, and its words replace the first pass's.
Usage: python3 -I tools/subs/refine.py  (then run build_subs.py again)"""
import json, wave, re, pathlib, numpy as np
from faster_whisper import WhisperModel
OUT = pathlib.Path('/home/user/Dawn/review/v8/subs')
W = json.load(open(OUT / 'whisper_words.json')); F = json.load(open(OUT / 'fast_windows.json'))
wf = wave.open(str(OUT / 'narration_16k.wav')); pcm = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
# merge and widen windows; start each at a pause so no word is cut
win = []
for a, b in sorted(F):
    a, b = a - 4, b + 3
    if win and a <= win[-1][1]: win[-1][1] = max(win[-1][1], b)
    else: win.append([a, b])
# expected text for the prompt: the script tokens the current subtitles place in the window
srt = open(OUT / 'Dawn_v8_en.srt', encoding='utf-8').read().strip().split('\n\n')
def sec(x): h, m, s = x.replace(',', '.').split(':'); return int(h) * 3600 + int(m) * 60 + float(s)
cues = [(sec(b.split('\n')[1].split(' --> ')[0]), ' '.join(b.split('\n')[2:])) for b in srt]
model = WhisperModel('base.en', device='cpu', compute_type='int8', cpu_threads=2)
for a, b in win:
    # snap the window edges to gaps between first-pass words
    before = [w for w in W if w['e'] <= a]; a = before[-1]['e'] if before else max(0, a)
    after = [w for w in W if w['s'] >= b]; b = after[0]['s'] if after else b
    prompt = ' '.join(t for s, t in cues if a - 2 <= s <= b)[-800:]
    clip = pcm[int(a * 16000):int(b * 16000)]
    segs, _ = model.transcribe(clip, word_timestamps=True, beam_size=5, initial_prompt=prompt, condition_on_previous_text=False)
    new = [{'w': w.word.strip(), 's': round(a + w.start, 3), 'e': round(a + w.end, 3)} for s in segs for w in s.words]
    old_n = sum(1 for w in W if a <= w['s'] < b)
    if len(new) <= old_n: print(f'{a:7.1f}-{b:7.1f}: kept first pass ({old_n} vs {len(new)})'); continue
    W = [w for w in W if not (a <= w['s'] < b)] + new
    W.sort(key=lambda w: w['s'])
    print(f'{a:7.1f}-{b:7.1f}: {old_n} -> {len(new)} words')
json.dump(W, open(OUT / 'whisper_words.json', 'w'))
