#!/usr/bin/env bash
# Swap the re-paced VO (tools/vo/pace2.py output in vo_staging/<P>/) into vo/<P>/.  NOT run yet: Geoff listens first
# (review/vo_repace/spots.mp3, notes.md).
#   1. backs up the whole vo/<P>/ folder to vo/_pre_repace_1214/<P>/ (refuses if that backup already exists),
#   2. moves in the staged files: the paced line files named in vo_staging/<P>/lines.json, their per-line <stem>.words.json,
#      lines.json, words.json, warp.json, pace2_log.json, and vo_staging/<P>/prepace/* into vo/<P>/prepace/
#      (P1: L19_d2.mp3 + words = the raw 14 Dec L19 take, which gen_lines.py had written to vo/P1/L19.mp3).
# Nothing else in vo/<P>/ changes (old takes, coldopen/, prepace originals stay). Undo: rm -r vo/<P>; mv vo/_pre_repace_1214/<P> vo/<P>.
# Usage: bash tools/vo/swap_staging.sh [P1 P2 ...]      (default: all seven Parts)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
PARTS=("$@"); [ ${#PARTS[@]} -eq 0 ] && PARTS=(P1 P2 P3 P4 P5 P6 P7)
BK="vo/_pre_repace_1214"
for P in "${PARTS[@]}"; do
  [ -f "vo_staging/$P/lines.json" ] || { echo "$P: no vo_staging/$P/lines.json, skipped"; continue; }
  [ -e "$BK/$P" ] && { echo "$P: backup $BK/$P already exists, refusing (swap already done?)"; exit 1; }
done
mkdir -p "$BK"
for P in "${PARTS[@]}"; do
  S="vo_staging/$P"; D="vo/$P"
  [ -f "$S/lines.json" ] || continue
  cp -a "$D" "$BK/$P"
  python3 -I - "$S" <<'EOF' | while IFS= read -r f; do mv -f "$S/$f" "$D/$f"; done
import json, sys, pathlib
s = pathlib.Path(sys.argv[1])
for l in json.load(open(s / 'lines.json'))['lines']:
    print(l['file'])
    w = pathlib.Path(l['file']).stem + '.words.json'
    if (s / w).exists(): print(w)
EOF
  for f in lines.json words.json warp.json pace2_log.json; do mv -f "$S/$f" "$D/$f"; done
  if [ -d "$S/prepace" ]; then mv -f "$S"/prepace/* "$D/prepace/" && rmdir "$S/prepace"; fi
  echo "$P: swapped (backup in $BK/$P)"
done
cat <<'MSG'
Next (not done by this script):
  - P3B: motion/src/p3b/Firsts.tsx asks for wl('L83', 'Expert' / 'timeline,' / 'read'): those words are cut from L83 now,
    so P3B throws until the Firsts gallery is re-cued (e.g. on 'Around') and P3B.tsx L83_AT checked.
  - Re-render every section whose Part changed (all of P1-P7 except OPENING / COIN-END); SECTION-A's job copies
    vo/P1/L05..L13.mp3 to motion/public/vo/*_paced.mp3 itself. Then assemble_film_v3.sh.
MSG
