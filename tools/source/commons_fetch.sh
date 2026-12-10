#!/bin/bash
# Fetch Commons originals from a queue file (dest_dir|File:Title), 25 s apart; skips files already present; logs ok/fail.
Q=${1:-gen/broll/commons_queue_all.txt}; LOG=gen/broll/commons_fetch.log
cd /home/user/Dawn
while IFS='|' read -r dest title; do
  [ -z "$dest" ] && continue
  name=$(echo "${title#File:}" | tr ' /' '__')
  out="$dest/commons_$name"
  if [ -s "$out" ] && ! file "$out" | grep -qi html; then continue; fi
  mkdir -p "$dest"
  enc=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1].replace(" ","_")))' "${title#File:}")
  code=$(curl -sL -A "DawnFilmResearch/1.0 (documentary b-roll)" -o "$out" -w "%{http_code}" "https://commons.wikimedia.org/wiki/Special:FilePath/$enc")
  if [ "$code" = 200 ] && ! file "$out" | grep -qi html; then echo "ok   $code $out" >> $LOG; else echo "FAIL $code $title" >> $LOG; rm -f "$out"; fi
  sleep 25
done < "$Q"
echo "finished $(date +%T)" >> $LOG
