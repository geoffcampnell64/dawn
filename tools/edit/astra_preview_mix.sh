#!/bin/bash
# v3 (16 Dec): + the Astra B-roll stem (zips 7-9) at the same offset, not ducking anything; the music duck under the graphics
# stem is slower and shallower (attack 60 ms, release 0.9 s, ratio 1.4), per Geoff's note on volume changes.
# v2 (Geoff: Astra too quiet, mix unbalanced; reference = the cold-open burst ticks): Astra +3 dB (was -3), and the music ducks
# under Astra's events (sidechain from the Astra stem, threshold -50 dBFS, ratio 1.6: about 4 dB at a typical event, 6 at loud ones).
# Preview: v7 picture + v7 mix rebuilt with Astra's motion-graphics Foley (the matching ElevenLabs light sounds muted). Audio-only rebuild.
set -euo pipefail
cd /home/user/Dawn; S=/tmp/claude-0/s/986688174226/scratchpad; G=${ASTRA_G:-3}; DR=${DUCK_RATIO:-1.4}; OUTF=${OUTF:-review/v8/Dawn_v7_astra_preview_720p.mp4}
M=renders/FILM/manifest_20261215_1421.txt
inputs=(); fa=""; n=0
while read sec f d; do case "$sec" in [A-Z]*) [[ "$d" =~ ^[0-9.]+$ ]] || continue; [ -f "$f" ] || continue
  inputs+=(-i "$f"); fo=$(python3 -c "print(max(0.0,$d-0.010))")
  fa+="[$n:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=0:$d,asetpts=PTS-STARTPTS,afade=t=in:d=0.010,afade=t=out:st=$fo:d=0.010[a$n];"; n=$((n+1));; esac
done < $M
cat=""; for ((i=0;i<n;i++)); do cat+="[a$i]"; done
inputs+=(-i $S/foley_v7.flac -i review/music/stems/music_v7b.wav -i $S/light_v7m.flac -i ${GFX:-sfx/foley_v8/astra_gfx_v7t.flac} -i ${BROLL:-sfx/foley_v8/astra_broll_v7t.flac})
x="[$n:a]aformat=sample_fmts=fltp:channel_layouts=stereo[fx];[$((n+1)):a]aformat=sample_fmts=fltp:channel_layouts=stereo[mu0];[$((n+2)):a]aformat=sample_fmts=fltp:channel_layouts=stereo[lx];[$((n+3)):a]aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${G}dB,asplit=2[as][sc];[mu0][sc]sidechaincompress=threshold=0.00316:ratio=${DR}:attack=60:release=900:level_sc=1[mu];[$((n+4)):a]aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${GB:-0}dB[br]"
chain="${fa}${cat}concat=n=$n:v=0:a=1[m0];$x;[m0][fx][mu][lx][as][br]amix=inputs=6:normalize=0:duration=first"
meas=$(ffmpeg -hide_banner -nostats "${inputs[@]}" -filter_complex "${chain},loudnorm=I=-14:TP=-1:LRA=11:print_format=json[o]" -map "[o]" -f null - 2>&1 | sed -n '/^{/,/^}/p')
read MI MTP MLRA MTH OFF <<< $(echo "$meas" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")
echo "in I=$MI TP=$MTP"
ffmpeg -v error -y "${inputs[@]}" -i renders/FILM/Dawn_20261215_1421_720p.mp4 -filter_complex "${chain},loudnorm=I=-14:TP=-1:LRA=11:measured_I=$MI:measured_TP=$MTP:measured_LRA=$MLRA:measured_thresh=$MTH:offset=$OFF:linear=true,aresample=48000[an]" \
  -map $((n+5)):v -map "[an]" -c:v copy -c:a aac -b:a 160k -movflags +faststart -shortest $OUTF
echo done
