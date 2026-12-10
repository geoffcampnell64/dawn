#!/bin/bash
# Resumable Remotion render: renders a composition in chunks so a container reboot only loses the chunk in progress.
# Usage: tools/render_chunked.sh <entry.tsx relative to motion/> <COMP> <silent_out.mp4 absolute> [extra remotion flags...]
# Chunks live in renders/_chunks/<COMP>-<srchash>/; finished chunks are reused when the source is unchanged.
set -euo pipefail
ROOT=/home/user/Dawn; ENTRY=$1; COMP=$2; OUT=$3; shift 3
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
CH=${CHUNK:-480}
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
DIR=$ROOT/renders/_chunks/$COMP-$HASH; mkdir -p $DIR
cd $ROOT/motion
B=$ROOT/renders/_chunks/bundle-$HASH
[ -f $B/index.html ] || { rm -rf $B; npx remotion bundle $ENTRY --out-dir $B --log=error; }
N=$(npx remotion compositions $B --browser-executable=$BROWSER --log=error "$@" 2>/dev/null | awk -v c="$COMP" '$1==c{for(i=1;i<=NF;i++) if($i ~ /^[0-9]+$/ && $(i+1) ~ /\(/) print $i}' | head -1)
[ -n "$N" ] || N=$(npx remotion compositions $B --browser-executable=$BROWSER --log=error 2>/dev/null | grep -E "^$COMP " | grep -oE "[0-9]+ \(" | head -1 | tr -dc 0-9)
[ -n "$N" ] || { echo "could not read duration of $COMP"; exit 1; }
echo "$COMP: $N frames in chunks of $CH -> $DIR"
: > $DIR/list.txt
for ((s=0; s<N; s+=CH)); do
  e=$((s+CH-1)); [ $e -ge $N ] && e=$((N-1))
  f=$(printf "%s/c_%06d_%06d.mp4" $DIR $s $e)
  if [ ! -s $f ]; then
    npx remotion render $B $COMP $f.part.mp4 --frames=$s-$e --concurrency 4 --muted --timeout=120000 --browser-executable=$BROWSER --log=error "$@"
    mv $f.part.mp4 $f
  fi
  echo "file '$f'" >> $DIR/list.txt
done
ffmpeg -v error -y -f concat -safe 0 -i $DIR/list.txt -c copy $OUT
echo "done $OUT"
