#!/bin/bash
# Dawn V12 audio (Geoff's 50 notes on V11): frame-exact events, the V12 layers, voice margins, B-roll mute, the tamed master, the limiter.
set -euo pipefail
cd /home/user/Dawn
S=renders/FILM/v12_stems
python3 -I tools/edit/v12_events.py
python3 -I tools/edit/v12_mix.py
python3 -I tools/edit/v11_voice_margin.py $S/V12_sec.flac $S/V12_astra.flac $S/V12_astra_m.flac 8
python3 -I tools/edit/v11_broll_mute.py $S/V12_astra_m.flac $S/V12_astra_mb.flac
python3 -I tools/edit/v11_voice_margin.py $S/V12_sec.flac $S/V12_scene.flac $S/V12_scene_m.flac 10
python3 -I tools/edit/v12_master.py
ffmpeg -v error -y -i $S/V12_mix_prenorm.flac -af "volume=9.0dB,alimiter=limit=0.75:level=false:attack=5:release=80:asc=1:latency=1" -c:a flac -sample_fmt s32 $S/V12_mix_final.flac
ffmpeg -nostats -i $S/V12_mix_final.flac -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|LRA:|Peak:"
rm -f $S/V12_astra_m.flac
echo "V12 mix done"
