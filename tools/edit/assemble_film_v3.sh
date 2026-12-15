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
# v3.7 (15 Dec, film v8). New flags (all off by default, so v3.6 jobs run exactly as before):
#   ASTRA=1            three Astra stems placed at assembly time from review/astra/v8_graphics_in (tools/edit/astra_graphics_track.py,
#                      on THIS manifest): graphics (PART1,PART2,BURSTS,Z11,Z12,Z13,Z12B,Z19) at ASTRA_GFX_DB (+3), B-roll beds (BROLL) at
#                      ASTRA_BROLL_DB (0), room tone (ROOM) at ASTRA_ROOM_DB (0). ASTRA_IN overrides the returns folder.
#   CLOCK_SHIFT=<json> section clock shift for audio placed from v7-clock tables (review/v8/p7_vo_shift.json: P7 +2.291667 s after
#                      78.673): passed as --shift to every Astra stem and to the Foley track (seg5_p7 -> the v8 COIN_AT).
#   MUSIC_DUCK=1       (default with ASTRA=1 and a music track) the music ducks under the graphics stem only, never under B-roll or room:
#                      sidechaincompress threshold 0.00316 (-50 dBFS), ratio DUCK_RATIO (1.4), attack 60 ms, release 900 ms, level_sc 1
#                      (the chain tested in tools/edit/astra_preview_mix.sh). MUSIC_DUCK=0 turns it off.
#   LIGHT_MUTE=<csv>   passed to light_track.py --mute (review/astra/v8_graphics/light_mute_v8.csv, built by tools/sfx/build_light_mute_v8.py).
#   CONTRAST=1         (default with ASTRA=1) after the mix, writes the background stem (everything but the narration) to
#                      Dawn_<stamp>_background.flac and runs tools/edit/contrast_check.py (voice = the joined section audio) BEFORE loudness
#                      normalisation (one linear gain on the whole mix: contrast unchanged). The report goes into the manifest; it never
#                      blocks delivery (Geoff reads it). CONTRAST_EXCEPT=<json>: exempt spans, [section, from_s, to_s, reason]
#                      (section-local; or [start, end, reason] in film s), converted by tools/edit/mix_windows.py and passed as --except.
#   ASTRA_TRIMS=<json> per-window level trims of the Astra stems: [stem (gfx|broll|room), section, from_s, to_s, dB, note], section-local
#                      on the film's clock, full trim inside the window, 0.5 s ramps outside it (tools/edit/mix_windows.py; v8: review/v8/mix_trims_v8.json).
#   MUSIC_PRE length:  checked against the film length from the manifest: >0.05 s off is logged, >MUSIC_LEN_TOL (0.5) s stops (MUSIC_LEN_FORCE=1 overrides).
#   Every stem is stored as FLAC (lossless) as soon as it is built, to keep disk use down (each WAV is ~750 MB).
#   Dry run (no new renders, no encode): MANIFEST_IN=<manifest> takes the section files and lengths from that manifest (audio files allowed),
#   FILM_OUT=<dir> writes there instead of renders/FILM, DRY_RUN=1 stops after the stems, the background, the voice and the contrast check.
set -euo pipefail
cd /home/user/Dawn
OUT=${FILM_OUT:-renders/FILM}; mkdir -p $OUT
stamp=$(date -u +%Y%m%d_%H%M)
to_flac(){ ffmpeg -v error -y -i "$1" -c:a flac "${1%.wav}.flac" && rm -f "$1"; }   # lossless; stems are ~750 MB as WAV
ASTRA=${ASTRA:-0}; CONTRAST=${CONTRAST:-$ASTRA}
newest(){ ls renders/$1/$2_v*.mp4 2>/dev/null | grep -v '_silent\|_picture' | sort -V | tail -1; }
# 14 Dec (Geoff, the ending): P7 -> COIN-END (the coin lands and spins; Haldane's line is read over it; hard cut to black before it
# falls; 2 s of black inside the render) -> end. COIN-END replaces the HALDANE card section; there is no fade-out (motion/src/ending).
order=("P1 OPENING" "P1 SECTION-A" "P1 SECTION-B" "P1 SECTION-C" "P2 P2A" "P2 P2B" "P3 P3A" "P3 P3B" "P4 P4" "P5 P5" "P6 P6" "P7 P7" "P7 COIN-END")
inputs=(); fv=""; fa=""; n=0; T=0; : > $OUT/manifest_$stamp.txt
for e in "${order[@]}"; do set -- $e
  if [ -n "${MANIFEST_IN:-}" ]; then   # v3.7: sections (file, length) from a given manifest (dry runs)
    f=$(awk -v s=$2 '$1==s && NF==3 {print $2; exit}' "$MANIFEST_IN"); d=$(awk -v s=$2 '$1==s && NF==3 {print $3; exit}' "$MANIFEST_IN")
    [ -z "$f" ] || [ ! -f "$f" ] && { echo "MISSING $2 in $MANIFEST_IN"; exit 1; }
  else
  f=$(newest $1 $2)
  [ "$2" = OPENING ] && { s=$(ls renders/P1/OPENING_v*_score.mp4 2>/dev/null | sort -V | tail -1); [ -n "$s" ] && f=$s; }
  [ -z "$f" ] && { echo "MISSING $2"; exit 1; }
  d=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$f" | tr -d ',[:space:]')
  fi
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
# from this manifest (tools/edit/foley_track.py). FOLEY=0 turns it off. v3.7: CLOCK_SHIFT is passed as --shift.
FX=""; XS=""; XN=0
SH=(); [ -n "${CLOCK_SHIFT:-}" ] && SH=(--shift "$CLOCK_SHIFT")
add_stem(){ # file label [extra filter]: one more background input, resampled to the mix format
  inputs+=(-i "$1"); FX="${FX:+$FX;}[$((n+XN)):a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo${3:+,$3}[$2]"; XN=$((XN+1)); }
if [ "${FOLEY:-1}" != 0 ] && python3 -I tools/edit/foley_track.py $OUT/manifest_$stamp.txt $OUT/_foley_$stamp.wav "${SH[@]}" >> $OUT/manifest_$stamp.txt; then
  to_flac $OUT/_foley_$stamp.wav; add_stem $OUT/_foley_$stamp.flac fx; XS="[fx]"
fi
# v3.4 (15 Dec): the score. MUSIC_CUES=<cues.json> builds the music track (tools/edit/music_track.py: per-cue fixed gain at
# MUSIC_TARGET dB under the voice, default 18, Geoff; the 1-4 kHz carve; Foley kept on top; no music in the crescendo, COIN-END
# or OPENING) and mixes it in before loudness normalisation, beside the Foley.
DUCK=0
if [ -n "${MUSIC_CUES:-}" ]; then
  if [ -n "${MUSIC_PRE:-}" ]; then   # built ahead on the same section lengths; v3.7: snapshot as FLAC (lossless), length checked
    ffmpeg -v error -y -i "$MUSIC_PRE" -c:a flac $OUT/_music_$stamp.flac; echo "music: prebuilt $MUSIC_PRE" >> $OUT/manifest_$stamp.txt
    ML=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/_music_$stamp.flac | tr -d ',[:space:]')
    MD=$(python3 -c "print(round($ML-$T,4))"); echo "music length $ML s, film $T s (diff $MD s)" | tee -a $OUT/manifest_$stamp.txt
    if python3 -c "import sys; sys.exit(0 if abs($MD) > ${MUSIC_LEN_TOL:-0.5} else 1)" && [ "${MUSIC_LEN_FORCE:-0}" != 1 ]; then
      echo "STOP: MUSIC_PRE is $MD s off the film length: built on other section lengths? (MUSIC_LEN_FORCE=1 to go on)" | tee -a $OUT/manifest_$stamp.txt; exit 1
    elif python3 -c "import sys; sys.exit(0 if abs($MD) > 0.05 else 1)"; then echo "WARNING: music length differs from the film by $MD s" | tee -a $OUT/manifest_$stamp.txt; fi
  else python3 -I tools/edit/music_track.py $OUT/manifest_$stamp.txt "$MUSIC_CUES" $OUT/_music_$stamp.wav --target ${MUSIC_TARGET:-18} | tee -a $OUT/manifest_$stamp.txt
    to_flac $OUT/_music_$stamp.wav; fi
  # v3.7: with the Astra graphics stem the music is labelled [mu0] here and ducked into [mu] below
  if [ "$ASTRA" = 1 ] && [ "${MUSIC_DUCK:-1}" != 0 ]; then DUCK=1; add_stem $OUT/_music_$stamp.flac mu0; else add_stem $OUT/_music_$stamp.flac mu; fi
  XS="$XS[mu]"
fi
# v3.5 (15 Dec): the light Foley (cubes, paper, charts, whooshes; ElevenLabs library sfx/light/lib, spotting sfx/light/spotting_*.csv)
# v3.7: LIGHT_MUTE=<csv> skips the rows Astra voices and the text-landing ticks (tools/sfx/build_light_mute_v8.py)
if [ "${LIGHT_SFX:-0}" != 0 ]; then
  LM=(); [ -n "${LIGHT_MUTE:-}" ] && { LM=(--mute "$LIGHT_MUTE"); echo "light mute: $LIGHT_MUTE ($(($(wc -l < "$LIGHT_MUTE")-1)) keys)" >> $OUT/manifest_$stamp.txt; }
  python3 -I tools/sfx/light_track.py $OUT/manifest_$stamp.txt $OUT/_light_$stamp.wav "${LM[@]}" | tail -1 | tee -a $OUT/manifest_$stamp.txt
  to_flac $OUT/_light_$stamp.wav; add_stem $OUT/_light_$stamp.flac lx; XS="$XS[lx]"
fi
# v3.7 (15 Dec): Astra's motion-graphics Foley, B-roll beds and room tone (review/astra/v8_graphics/README.md 6-6d), placed on this manifest
if [ "$ASTRA" = 1 ]; then
  AIN=${ASTRA_IN:-review/astra/v8_graphics_in}
  for st in "gfx PART1,PART2,BURSTS,Z11,Z12,Z13,Z12B,Z19 ${ASTRA_GFX_DB:-3}" "broll BROLL ${ASTRA_BROLL_DB:-0}" "room ROOM ${ASTRA_ROOM_DB:-0}"; do
    set -- $st; w=$OUT/_astra_$1_$stamp.wav
    python3 -I tools/edit/astra_graphics_track.py "$AIN" $OUT/manifest_$stamp.txt $w --batch $2 "${SH[@]}" > $OUT/_astra_$1_$stamp.log
    echo "astra $1 ($2, ${3} dB): $(tail -1 $OUT/_astra_$1_$stamp.log)" | tee -a $OUT/manifest_$stamp.txt
    grep -E '^(missing|warning)|sound in the 2-pop|ends .* before' $OUT/_astra_$1_$stamp.log | sed "s/^/  astra $1: /" | tee -a $OUT/manifest_$stamp.txt || true
    to_flac $w
  done
  TG=""; TB=""; TR=""
  if [ -n "${ASTRA_TRIMS:-}" ]; then   # a broken trims file stops the run (set -e)
    echo "astra trims: $ASTRA_TRIMS (section-local windows, 0.5 s ramps outside each window)" >> $OUT/manifest_$stamp.txt
    TG=$(python3 -I tools/edit/mix_windows.py trims $OUT/manifest_$stamp.txt "$ASTRA_TRIMS" gfx 2>> $OUT/_trims_$stamp.log)
    TB=$(python3 -I tools/edit/mix_windows.py trims $OUT/manifest_$stamp.txt "$ASTRA_TRIMS" broll 2>> $OUT/_trims_$stamp.log)
    TR=$(python3 -I tools/edit/mix_windows.py trims $OUT/manifest_$stamp.txt "$ASTRA_TRIMS" room 2>> $OUT/_trims_$stamp.log)
    sed 's/^/  /' $OUT/_trims_$stamp.log | tee -a $OUT/manifest_$stamp.txt; rm -f $OUT/_trims_$stamp.log
  fi
  add_stem $OUT/_astra_gfx_$stamp.flac ag0 "volume=${ASTRA_GFX_DB:-3}dB${TG:+,$TG}"
  if [ $DUCK = 1 ]; then   # the duck keys on the graphics stem only (never on B-roll or room)
    FX="$FX;[ag0]asplit=2[ag][agsc];[mu0][agsc]sidechaincompress=threshold=0.00316:ratio=${DUCK_RATIO:-1.4}:attack=60:release=900:level_sc=1[mu]"
    echo "music duck: under the Astra graphics stem, threshold -50 dBFS, ratio ${DUCK_RATIO:-1.4}, attack 60 ms, release 900 ms" >> $OUT/manifest_$stamp.txt
  else FX="$FX;[ag0]anull[ag]"; fi
  add_stem $OUT/_astra_broll_$stamp.flac br "volume=${ASTRA_BROLL_DB:-0}dB${TB:+,$TB}"
  add_stem $OUT/_astra_room_$stamp.flac rt "volume=${ASTRA_ROOM_DB:-0}dB${TR:+,$TR}"
  XS="$XS[ag][br][rt]"
fi
if [ $XN -gt 0 ]; then
  graph="${fv}${fa}${cat_in}concat=n=$n:v=1:a=1[v][a0];${FX};[a0]${XS}amix=inputs=$((XN+1)):normalize=0:duration=first[a]"
fi   # the film ends on COIN-END's own cut to black (no hold, no fade)
# v3.7: the background stem (everything but the narration) and the contrast check, before loudness normalisation
acat=""; for ((i=0;i<n;i++)); do acat+="[a$i]"; done
if [ "$CONTRAST" = 1 ] && [ $XN -gt 0 ]; then
  bash render_queue/cpu_gate.sh
  BG=$OUT/Dawn_${stamp}_background.flac; VO=$OUT/_voice_$stamp.flac
  nice -n 5 ffmpeg -v error -y "${inputs[@]}" -filter_complex "${FX};${XS}amix=inputs=$XN:normalize=0:duration=longest,atrim=0:$T[bg]" -map "[bg]" -c:a flac -sample_fmt s32 $BG
  nice -n 5 ffmpeg -v error -y "${inputs[@]}" -filter_complex "${fa}${acat}concat=n=$n:v=0:a=1[vo]" -map "[vo]" -c:a flac -sample_fmt s32 $VO
  echo "background stem: $BG (pre-loudnorm; the mix's loudnorm is one linear gain)" | tee -a $OUT/manifest_$stamp.txt
  CE=(); if [ -n "${CONTRAST_EXCEPT:-}" ]; then   # section-local rows are converted to film time on this manifest
    python3 -I tools/edit/mix_windows.py except $OUT/manifest_$stamp.txt "$CONTRAST_EXCEPT" $OUT/_except_$stamp.json 2>&1 | sed 's/^/  contrast /' | tee -a $OUT/manifest_$stamp.txt
    CE=(--except $OUT/_except_$stamp.json); fi
  echo "contrast (tools/edit/contrast_check.py, voice = section audio, background = all other stems; report only, never blocks):" >> $OUT/manifest_$stamp.txt
  { python3 -I tools/edit/contrast_check.py $VO $BG "${CE[@]}" || echo "contrast: FAIL spans listed above (not blocking; for Geoff)"; } | sed 's/^/  /' | tee -a $OUT/manifest_$stamp.txt
  [ "${KEEP_VOICE:-0}" = 1 ] || rm -f $VO
fi
if [ "${DRY_RUN:-0}" = 1 ]; then echo "dry run: stems, background and contrast only; no loudness pass, no encode" | tee -a $OUT/manifest_$stamp.txt; exit 0; fi
# v3.2 (14 Dec, visual tells D1, the look bible's "one grain pass"): one luma grain over the whole film, at the master encode.
# Temporal uniform grain, strength GRAIN_S (default 7 at 1080p). True black stays black (house rule: black never lifted): the grain
# is masked out below luma 18 and ramps in fully by luma 36, so it lives in lines, fills, plates and footage. FILM_GRAIN=0 turns it off.
VOUT="[v]"
if [ "${FILM_GRAIN:-1}" != 0 ]; then
  graph+=";[v]split=3[g0][g1][g2];[g1]noise=c0s=${GRAIN_S:-7}:c0f=t+u[gn];[g2]lutyuv=y='clip((val-18)*14,0,255)':u=0:v=0[gm];[g0][gn][gm]maskedmerge[vg]"
  VOUT="[vg]"
fi
# pass 1: measure loudness of the joined mix (audio only)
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
  ${VENC:--c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p} -c:a aac -b:a 256k -movflags +faststart $OUT/Dawn_master_$stamp.mp4   # v3.8: VENC overrides (FINAL: x265 slow 10-bit)
M=$OUT/Dawn_master_$stamp.mp4
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $M | tr -d ',[:space:]')
if [ "${NO_PROXIES:-0}" = 0 ]; then   # v3.8: NO_PROXIES=1 skips the 720p and 960 copies (Geoff: final master only)
# one-file 720p for sending (target ~370 MB total)
vb=$(python3 -c "print(int(370e6*8/$dur/1000)-112)")k
nice -n 5 ffmpeg -v error -y -i $M -vf scale=1280:-2 -c:v libx264 -b:v $vb -pass 1 -passlogfile $OUT/_p2 -preset medium -an -f null /dev/null
nice -n 5 ffmpeg -v error -y -i $M -vf scale=1280:-2 -c:v libx264 -b:v $vb -pass 2 -preset medium -passlogfile $OUT/_p2 -c:a aac -b:a 112k -movflags +faststart $OUT/Dawn_${stamp}_720p.mp4
rm -f $OUT/_p2* $OUT/_foley_*.wav $OUT/_music_*.wav $OUT/_light_*.wav $OUT/_foley_$stamp.flac $OUT/_music_$stamp.flac $OUT/_light_$stamp.flac $OUT/_astra_*_$stamp.flac   # v3.7: stems are FLAC; placement logs (_astra_*.csv/.log) and the background stem stay
nice -n 5 ffmpeg -v error -y -i $M -vf scale=960:-2 -c:v libx264 -crf 29 -preset veryfast -c:a aac -b:a 96k -movflags +faststart $OUT/Dawn_${stamp}_960.mp4
fi
rm -f $OUT/_p2* $OUT/_foley_*.wav $OUT/_music_*.wav $OUT/_light_*.wav   # v3.8: stems cleaned with or without proxies
echo "done $M ${dur}s" | tee -a $OUT/manifest_$stamp.txt
