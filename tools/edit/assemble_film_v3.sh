#!/bin/bash
# Whole-film assembly v3 (12 Dec 2026, = v2 + the Haldane closing card after P7; ending: 1 s hold, 2.5 s fade over the card)
# v3.1 (14 Dec): the ending is COIN-END (renders/P7/COIN-END_v*.mp4): coin + Haldane over it, hard cut to black, 2 s black; no fade
# Whole-film assembly v2 (12 Dec 2026): ONE continuous encode instead of concat-copy.
# - newest render of each section, in film order (same selection rules as v1)
# - each section's audio is padded/trimmed to its picture length (no drift), with 10 ms fades at every join (no clicks)
# - the ending holds the final title 3 s longer and fades to black
# - two-pass EBU R128 loudness normalisation of the whole mix to -16 LUFS, true peak -1.5 dBTP
# Outputs in renders/FILM/: Dawn_master_<stamp>.mp4 (1080p24, crf 17 since v3.2, so the grain survives), Dawn_<stamp>_720p.mp4 (one file under 390 MB, for sending),
# Dawn_<stamp>_960.mp4 (review proxy), manifest_<stamp>.txt.
set -euo pipefail
cd /home/user/Dawn
OUT=renders/FILM; mkdir -p $OUT
stamp=$(date -u +%Y%m%d_%H%M)
newest(){ ls renders/$1/$2_v*.mp4 2>/dev/null | grep -v '_silent\|_picture' | sort -V | tail -1; }
# 14 Dec (Geoff, the ending): P7 -> COIN-END (the coin lands and spins; Haldane's line is read over it; hard cut to black before it
# falls; 2 s of black inside the render) -> end. COIN-END replaces the HALDANE card section; there is no fade-out (motion/src/ending).
order=("P1 OPENING" "P1 SECTION-A" "P1 SECTION-B" "P1 SECTION-C" "P2 P2A" "P2 P2B" "P3 P3A" "P3 P3B" "P4 P4" "P5 P5" "P6 P6" "P7 P7" "P7 COIN-END")
inputs=(); fv=""; fa=""; n=0; T=0; : > $OUT/manifest_$stamp.txt
for e in "${order[@]}"; do set -- $e; f=$(newest $1 $2)
  [ "$2" = OPENING ] && { s=$(ls renders/P1/OPENING_v*_score.mp4 2>/dev/null | sort -V | tail -1); [ -n "$s" ] && f=$s; }
  [ -z "$f" ] && { echo "MISSING $2"; exit 1; }
  d=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$f" | tr -d ',[:space:]')
  echo "$2 $f $d" >> $OUT/manifest_$stamp.txt
  inputs+=(-i "$f"); T=$(python3 -c "print($T+$d)")
  fo=$(python3 -c "print(max(0.0,$d-0.010))")
  fv+="[$n:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=24,format=yuv420p,setpts=PTS-STARTPTS[v$n];"
  fa+="[$n:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=0:$d,asetpts=PTS-STARTPTS,afade=t=in:d=0.010,afade=t=out:st=$fo:d=0.010[a$n];"
  n=$((n+1))
done
cat_in=""; for ((i=0;i<n;i++)); do cat_in+="[v$i][a$i]"; done
graph="${fv}${fa}${cat_in}concat=n=$n:v=1:a=1[v][a]"
# v3.3 (15 Dec): the Foley track (Geoff's Astra coin Foley, sfx/foley_v5) is mixed in BEFORE loudness normalisation, at film times
# from this manifest (tools/edit/foley_track.py). FOLEY=0 turns it off.
FX=""; XS=""; XN=0
if [ "${FOLEY:-1}" != 0 ] && python3 -I tools/edit/foley_track.py $OUT/manifest_$stamp.txt $OUT/_foley_$stamp.wav >> $OUT/manifest_$stamp.txt; then
  inputs+=(-i $OUT/_foley_$stamp.wav); FX="[$((n+XN)):a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[fx]"; XS="[fx]"; XN=$((XN+1))
fi
# v3.4 (15 Dec): the score. MUSIC_CUES=<cues.json> builds the music track (tools/edit/music_track.py: per-cue fixed gain at
# MUSIC_TARGET dB under the voice, default 18, Geoff; the 1-4 kHz carve; Foley kept on top; no music in the crescendo, COIN-END
# or OPENING) and mixes it in before loudness normalisation, beside the Foley.
if [ -n "${MUSIC_CUES:-}" ]; then
  if [ -n "${MUSIC_PRE:-}" ]; then cp "$MUSIC_PRE" $OUT/_music_$stamp.wav; echo "music: prebuilt $MUSIC_PRE" >> $OUT/manifest_$stamp.txt   # built ahead on the same section lengths
  else python3 -I tools/edit/music_track.py $OUT/manifest_$stamp.txt "$MUSIC_CUES" $OUT/_music_$stamp.wav --target ${MUSIC_TARGET:-18} | tee -a $OUT/manifest_$stamp.txt; fi
  inputs+=(-i $OUT/_music_$stamp.wav); FX="${FX:+$FX;}[$((n+XN)):a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[mu]"; XS="$XS[mu]"; XN=$((XN+1))
fi
# v3.5 (15 Dec): the light Foley (cubes, paper, charts, whooshes; ElevenLabs library sfx/light/lib, spotting sfx/light/spotting_*.csv)
if [ "${LIGHT_SFX:-0}" != 0 ]; then
  python3 -I tools/sfx/light_track.py $OUT/manifest_$stamp.txt $OUT/_light_$stamp.wav | tail -1 | tee -a $OUT/manifest_$stamp.txt
  inputs+=(-i $OUT/_light_$stamp.wav); FX="${FX:+$FX;}[$((n+XN)):a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[lx]"; XS="$XS[lx]"; XN=$((XN+1))
fi
if [ $XN -gt 0 ]; then
  graph="${fv}${fa}${cat_in}concat=n=$n:v=1:a=1[v][a0];${FX};[a0]${XS}amix=inputs=$((XN+1)):normalize=0:duration=first[a]"
fi   # the film ends on COIN-END's own cut to black (no hold, no fade)
# v3.2 (14 Dec, visual tells D1, the look bible's "one grain pass"): one luma grain over the whole film, at the master encode.
# Temporal uniform grain, strength GRAIN_S (default 7 at 1080p). True black stays black (house rule: black never lifted): the grain
# is masked out below luma 18 and ramps in fully by luma 36, so it lives in lines, fills, plates and footage. FILM_GRAIN=0 turns it off.
VOUT="[v]"
if [ "${FILM_GRAIN:-1}" != 0 ]; then
  graph+=";[v]split=3[g0][g1][g2];[g1]noise=c0s=${GRAIN_S:-7}:c0f=t+u[gn];[g2]lutyuv=y='clip((val-18)*14,0,255)':u=0:v=0[gm];[g0][gn][gm]maskedmerge[vg]"
  VOUT="[vg]"
fi
# pass 1: measure loudness of the joined mix (audio only)
acat=""; for ((i=0;i<n;i++)); do acat+="[a$i]"; done
LI=${LOUD_I:--16}; LTP=${LOUD_TP:--1.5}   # v3.4: delivery target (the music film uses -14 / -1, YouTube)
if [ $XN -gt 0 ]; then MCHAIN="${fa}${acat}concat=n=$n:v=0:a=1[m0];${FX};[m0]${XS}amix=inputs=$((XN+1)):normalize=0:duration=first,loudnorm="; else MCHAIN="${fa}${acat}concat=n=$n:v=0:a=1,loudnorm="; fi
meas=$(ffmpeg -hide_banner -nostats "${inputs[@]}" -filter_complex "${MCHAIN}I=$LI:TP=$LTP:LRA=11:print_format=json[o]" -map "[o]" -f null - 2>&1 | sed -n '/^{/,/^}/p')
mi=$(echo "$meas" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")
read MI MTP MLRA MTH OFF <<< "$mi"
echo "loudness in: I=$MI TP=$MTP LRA=$MLRA" | tee -a $OUT/manifest_$stamp.txt
echo "grain: FILM_GRAIN=${FILM_GRAIN:-1} GRAIN_S=${GRAIN_S:-7} (crf 17)" >> $OUT/manifest_$stamp.txt
ln="loudnorm=I=$LI:TP=$LTP:LRA=11:measured_I=$MI:measured_TP=$MTP:measured_LRA=$MLRA:measured_thresh=$MTH:offset=$OFF:linear=true"
# pass 2: one continuous encode
bash render_queue/cpu_gate.sh
nice -n 5 ffmpeg -v error -y "${inputs[@]}" -filter_complex "${graph};[a]${ln},aresample=48000[an]" -map "$VOUT" -map "[an]" \
  -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart $OUT/Dawn_master_$stamp.mp4
M=$OUT/Dawn_master_$stamp.mp4
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $M | tr -d ',[:space:]')
# one-file 720p for sending (target ~370 MB total)
vb=$(python3 -c "print(int(370e6*8/$dur/1000)-112)")k
nice -n 5 ffmpeg -v error -y -i $M -vf scale=1280:-2 -c:v libx264 -b:v $vb -pass 1 -passlogfile $OUT/_p2 -preset medium -an -f null /dev/null
nice -n 5 ffmpeg -v error -y -i $M -vf scale=1280:-2 -c:v libx264 -b:v $vb -pass 2 -preset medium -passlogfile $OUT/_p2 -c:a aac -b:a 112k -movflags +faststart $OUT/Dawn_${stamp}_720p.mp4
rm -f $OUT/_p2* $OUT/_foley_*.wav $OUT/_music_*.wav $OUT/_light_*.wav
nice -n 5 ffmpeg -v error -y -i $M -vf scale=960:-2 -c:v libx264 -crf 29 -preset veryfast -c:a aac -b:a 96k -movflags +faststart $OUT/Dawn_${stamp}_960.mp4
echo "done $M ${dur}s" | tee -a $OUT/manifest_$stamp.txt
