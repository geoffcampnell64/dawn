#!/bin/bash
# Generate every score cue plan in music/plans/score/*.json once (ElevenLabs Music v2.5, paid), one at a time (the API refuses
# parallel requests), skipping cues whose music/score/<cue>_v1.mp3 already exists. Usage: bash tools/music/gen_score.sh [cue ...]
# Log: music/score/gen.log. Every call is logged in ledger/generations.csv by gen_cue.py.
cd /home/user/Dawn; mkdir -p music/score
plans=("$@"); [ ${#plans[@]} -eq 0 ] && plans=($(ls music/plans/score/*.json | xargs -n1 basename | sed 's/\.json$//'))
for c in "${plans[@]}"; do
  out=music/score/${c}_v1.mp3
  [ -s "$out" ] && { echo "$(date +%T) skip $c (exists)" >> music/score/gen.log; continue; }
  echo "$(date +%T) start $c" >> music/score/gen.log
  if python3 -I tools/music/gen_cue.py music/plans/score/$c.json $out --go >> music/score/gen.log 2>&1; then echo "$(date +%T) done $c" >> music/score/gen.log
  else echo "$(date +%T) FAIL $c" >> music/score/gen.log; sleep 20; fi
  sleep 2
done
echo "$(date +%T) ALL DONE" >> music/score/gen.log
