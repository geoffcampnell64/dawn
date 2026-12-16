"""Narration-only track of the v8 film (the section renders carry narration only), in film time, transcribed with faster-whisper
base.en (local, cached) with word timestamps. Writes review/v8/subs/whisper_words.json. Usage: python3 -I tools/subs/transcribe.py"""
import json, subprocess, pathlib
ROOT = pathlib.Path('/home/user/Dawn'); OUT = ROOT / 'review/v8/subs'; OUT.mkdir(parents=True, exist_ok=True)
man = [l.split() for l in open(ROOT / 'renders/FILM/manifest_20261216_0430.txt').read().splitlines()[:13]]
lst = OUT / 'sections.txt'; lst.write_text(''.join(f"file '{ROOT / m[1]}'\n" for m in man))
wav = OUT / 'narration_16k.wav'
inputs, flt = [], []
for i, m in enumerate(man):
    inputs += ['-i', str(ROOT / m[1])]
    flt.append(f'[{i}:a]aresample=16000,pan=mono|c0=0.5*c0+0.5*c1,apad=whole_dur={m[2]},atrim=0:{m[2]}[a{i}]')
flt.append(''.join(f'[a{i}]' for i in range(len(man))) + f'concat=n={len(man)}:v=0:a=1[o]')
if not wav.exists(): subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(flt), '-map', '[o]', str(wav)], check=True)
from faster_whisper import WhisperModel
model = WhisperModel(__import__('os').environ.get('WMODEL', 'base.en'), device='cpu', compute_type='int8', cpu_threads=3)
import wave, numpy as np
wf = wave.open(str(wav)); pcm = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
segs, _ = model.transcribe(pcm, word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=False)
words = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for s in segs for w in s.words]
json.dump(words, open(OUT / 'whisper_words.json', 'w'))
print(len(words), 'words; last at', words[-1]['e'])
