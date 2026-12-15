"""Build one listening reel of the music auditions with spoken titles (free Piper TTS, not ElevenLabs; review aid only,
never in the film). Each audition: "Number N. <role>." then each candidate announced by letter just before it plays.
Usage: python3 -I tools/music/audition_reel.py PIPER_BIN PIPER_MODEL OUT.mp3
"""
import json, pathlib, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
PIPER, MODEL, OUT = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3])
SHORT = {  # what Geoff hears before each candidate (short, plain)
 1: ["Glassy synth with a horn below, over organ.", "Solo horn over strings."],
 2: ["Stage one. A pure sine pulse with pizzicato strings.", "Stage two. A moving analog arpeggio, filter opening.", "Stage three. F M bells over a wavetable pad."],
 3: ["Stage four. A granular cloud with sequences in canon.", "Degraded. Tape-warped and bit-crushed."],
 4: ["Cellos in unison over organ.", "Cellos with a warm synth in unison."],
 5: ["Double basses rubbing D against E flat, with beating sub tones.", "Bass clarinet and contrabassoon cluster."],
 6: ["Warm bed. Cellos, basses, organ pedal, high harmonics."],
 7: ["Cool bed. Sub bass and a filtered analog pad.", "Granular cloud on one chord."],
 8: ["Glassy string tremolo and bass clarinet over a sub pulse.", "Bowed vibraphone and cymbal over a sub pulse."],
 9: ["Chamber strings, then a horn choir.", "Low brass chorale with organ."],
 10: ["Harp and F M arpeggio over violin harmonics.", "Celesta with harp."],
 11: ["Modular synth sequence in five four, tuba, trombone, timpani.", "Low strings, spiccato, with timpani."],
 12: ["Synth sequence doubled by vibraphone and pizzicato, one anvil hit.", "Cimbalom ostinato."],
 13: ["Alto flute, low strings and harp.", "Two French horns over low strings."],
 14: ["The ending. The opener's palette, warmed."],
}
NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen']
tmp = pathlib.Path(tempfile.mkdtemp())
def say(text, name):
    w = tmp / f'{name}.wav'
    subprocess.run([PIPER, '-m', MODEL, '-f', str(w)], input=text.encode(), check=True, capture_output=True)
    return w
def norm(src, dst, lufs, ss=None, t=None):
    cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y'] + (['-ss', str(ss)] if ss is not None else []) + \
          (['-t', str(t)] if t is not None else []) + ['-i', str(src), '-af', f'loudnorm=I={lufs}:TP=-2,aresample=44100',
          '-ac', '2', str(dst)]
    subprocess.run(cmd, check=True); return dst
def silence(sec, name):
    w = tmp / f'{name}.wav'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r=44100:cl=stereo',
                    '-t', str(sec), str(w)], check=True); return w
parts, letters = [], 'ABC'
parts.append(norm(say('Music auditions for the film. Fourteen auditions. Each one has a number and a role, and each candidate is '
                      'announced by letter just before it plays. Mark each one A, B, C, or neither.', 'intro'), tmp / 'intro_n.wav', -18))
parts.append(silence(1.0, 'gap0'))
for n in range(1, 15):
    spec = json.loads((ROOT / f'music/plans/aud/aud_{n:02d}.json').read_text())
    mp3 = ROOT / f'music/aud/AUD-{n:02d}.mp3'
    if not mp3.exists():
        print('missing', mp3); continue
    parts.append(norm(say(f'Number {NUM[n]}. {spec["role"]}.', f't{n}'), tmp / f't{n}_n.wav', -18))
    parts.append(silence(0.6, f'g{n}'))
    t0 = 0.0
    chunks = spec['composition_plan']['chunks']
    for i, c in enumerate(chunks):
        d = c['duration_ms'] / 1000
        lab = (letters[i] + '. ') if len(chunks) > 1 else ''
        parts.append(norm(say(lab + SHORT[n][i], f's{n}{i}'), tmp / f's{n}{i}_n.wav', -18))
        parts.append(silence(0.3, f'h{n}{i}'))
        parts.append(norm(mp3, tmp / f'm{n}{i}.wav', -18, t0, d + (0.0 if i < len(chunks) - 1 else 2.0)))
        parts.append(silence(0.8, f'k{n}{i}'))
        t0 += d
    parts.append(silence(1.2, f'e{n}'))
parts.append(norm(say('That is all fourteen.', 'outro'), tmp / 'outro_n.wav', -18))
lst = tmp / 'list.txt'
lst.write_text(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst),
                '-c:a', 'libmp3lame', '-b:a', '192k', str(OUT)], check=True)
print('wrote', OUT)
