# Word timings for each recorded VO line (local faster-whisper, CPU). Output: vo/P1/words.json {L1: [[word, start, end], ...]}
import json, subprocess, sys
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel
root = Path(sys.argv[1]); part = sys.argv[2] if len(sys.argv) > 2 else 'P1'
vo = json.load(open(root / f'vo/{part}/lines.json'))
m = WhisperModel('base.en', device='cpu', compute_type='int8')
out = {}
for L in vo['lines']:
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(root / f'vo/{part}' / L['file']), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=5, vad_filter=False)
    out[L['line']] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    print(L['line'], len(out[L['line']]), flush=True)
json.dump(out, open(root / f'vo/{part}/words.json', 'w'))
