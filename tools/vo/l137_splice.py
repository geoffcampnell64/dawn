"""Splice the new L137 question sentence (tools/vo/l137_question.py take, vo/P7/takes/L137q_<take>.mp3) into vo/P7/L137.mp3.
Usage: python3 -I tools/vo/l137_splice.py [take=a] [--write]      (without --write: print the plan only)

Old L137 (paced 14 Dec take, kept as vo/P7/L137_pre15dec.mp3 + .words.json) says "... You might also write to them with one
question: what is your plan for sharing the gains from AI before 2030? Then talk about it ..."; the new sentence replaces the old
one from "You" to "thirty?", whole (the cuts sit in the sentence pauses either side, so nothing of the old voice is joined mid-phrase).
  * A (old, in the silence before "You", -95 dB) = new take 0.000 s (-103 dB; "You" onset 0.05 s in both: old 26.15 s).
  * B (old, in the silence after "thirty?" has decayed, -97 dB) = new take 9.000 s ("thirty?" decayed by 8.98 s); the old decay
    ended at 32.55 s, so the pause to "Then" keeps its length (+/- the few ms that round the shift to whole frames).
  * The new take's pause after "question:" (0.53 s acoustic) is closed to 0.30 s, the tools/vo/pace2.py clause rule
    (220 + 8 ms x 10 words): 0.23 s of the take's own quiet (-59..-68 dB) is cut at 2.31 s. "control," keeps its pause + breath.
  * Every join is a 10 ms equal-power (sin/cos) crossfade in quiet audio. Gain: the new take is matched to the old replaced
    sentence's integrated loudness (EBU R128). Output mp3 192k mono 44.1 kHz (as pace2).
  * The shift (new L137 minus old) is rounded to whole 24 fps frames by moving B a few ms inside the silence.
Words: old words before "You" unchanged; the new sentence's words from the take's ElevenLabs alignment (the method every VO
words file in vo/ uses), offset onto the splice; old words from "Then" on + the shift.
Prints the shift and the L137-local time it starts (B, the end of the replaced sentence on the old clock)."""
import json, shutil, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SR, FPS, XF = 44100, 24, 0.010
P7 = ROOT / 'vo/P7'
A_OLD, B_NEW_GUESS, B_OLD_GUESS = 26.10, 9.00, 32.57       # seconds (see above)
CUT = (2.31, 2.54)                                         # new-take seconds removed (inside the "question:" pause)
FIRST_OLD, LAST_OLD = 77, 98                               # old word indices replaced: "You" .. "thirty?"


def load(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)


def lufs(y):
    p = subprocess.run(['ffmpeg', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                       input=y.astype(np.float32).tobytes(), capture_output=True)
    e = p.stderr.decode(); return float(json.loads(e[e.rindex('{'):e.rindex('}') + 1])['input_i'])


def join(a, b):
    """a then b with an XF equal-power crossfade (b's first XF overlaps a's last XF)."""
    n = int(XF * SR); t = (np.arange(n) + 0.5) / n
    return np.concatenate([a[:-n], a[-n:] * np.cos(t * np.pi / 2) + b[:n] * np.sin(t * np.pi / 2), b[n:]])


def main():
    take = next((x for x in sys.argv[1:] if not x.startswith('--')), 'a'); write = '--write' in sys.argv
    old_mp3 = P7 / 'L137_pre15dec.mp3' if (P7 / 'L137_pre15dec.mp3').exists() else P7 / 'L137.mp3'
    old_wj = P7 / 'L137_pre15dec.words.json' if (P7 / 'L137_pre15dec.words.json').exists() else P7 / 'L137.words.json'
    old, new = load(old_mp3), load(P7 / f'takes/L137q_{take}.mp3')
    ow, nw = json.load(open(old_wj)), json.load(open(P7 / f'takes/L137q_{take}.words.json'))
    assert ow[FIRST_OLD][0] == 'You' and ow[LAST_OLD][0] == 'thirty?' and ow[LAST_OLD + 1][0] == 'Then', 'old words moved'
    n = int(XF * SR); s = lambda t: int(round(t * SR))
    # the new sentence: [0, CUT0) + [CUT1, B_NEW), then gain-matched to the old sentence
    seg = join(new[:s(CUT[0]) + n], new[s(CUT[1]):s(B_NEW_GUESS) + n])
    new_len = (len(seg) - n) / SR                              # what it adds between A and B (the trailing XF overlaps old after B)
    # B on the old clock so that the shift is whole frames
    shift_raw = new_len - (B_OLD_GUESS - A_OLD)
    shift = round(shift_raw * FPS) / FPS
    b_old = A_OLD + new_len - shift
    assert abs(b_old - B_OLD_GUESS) < 0.03, b_old
    i_old, i_new = lufs(old[s(A_OLD):s(b_old)]), lufs(seg)
    g = i_old - i_new; seg = seg * 10 ** (g / 20)
    head = old[:s(A_OLD) + n]                                  # head's last XF crossfades into seg's first XF
    y = join(head, seg)
    y = join(y, old[s(b_old):])                                # seg's last XF (new take from B_NEW_GUESS) crossfades into old from b_old
    dur_old, dur_new = len(old) / SR, len(y) / SR
    # words
    off_a = A_OLD
    def nmap(t):   # new-take seconds -> new L137 seconds
        return off_a + (t if t < CUT[0] else t - (CUT[1] - CUT[0]))
    words = [list(w) for w in ow[:FIRST_OLD]]
    words += [[w, round(nmap(a), 3), round(nmap(b), 3)] for w, a, b in nw]
    words += [[w, round(a + shift, 3), round(b + shift, 3)] for w, a, b in ow[LAST_OLD + 1:]]
    rep = dict(take=take, A_old=A_OLD, B_old=round(b_old, 4), new_sentence_s=round(new_len, 4), old_sentence_s=round(b_old - A_OLD, 4),
               shift_s=round(shift, 6), shift_frames=round(shift * FPS), gain_db=round(g, 2), I_old_sentence=i_old, I_new_take=i_new,
               dur_old=round(dur_old, 4), dur_new=round(dur_new, 4), dur_diff=round(dur_new - dur_old, 4))
    print(json.dumps(rep, indent=1))
    if not write: return
    if not (P7 / 'L137_pre15dec.mp3').exists():
        shutil.copy2(P7 / 'L137.mp3', P7 / 'L137_pre15dec.mp3'); shutil.copy2(P7 / 'L137.words.json', P7 / 'L137_pre15dec.words.json')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k',
                    str(P7 / 'L137.mp3')], input=y.astype(np.float32).tobytes(), check=True)
    (P7 / 'L137.words.json').write_text(json.dumps(words, separators=(',', ':')))
    (P7 / 'takes/L137_splice.json').write_text(json.dumps(rep, indent=1))
    print('written vo/P7/L137.mp3, L137.words.json (old take L137_pre15dec.*)')


if __name__ == '__main__':
    main()
